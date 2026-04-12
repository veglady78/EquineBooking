import { prisma } from "@/lib/prisma";
import type { BookingStatus, PaymentMethod } from "@prisma/client";
import { CANCELLATION_POLICY } from "@/lib/constants";
import { generateBookingRef } from "@/lib/utils";

export type CancellationPreview = {
  canCancel: boolean;
  refundPercentage: number;
  refundAmountInPence: number;
  policyDescription: string;
};

export class BookingService {
  /**
   * Check if a slot has availability for a new booking.
   */
  static async checkAvailability(slotId: string): Promise<{
    available: boolean;
    spotsLeft: number;
  }> {
    const slot = await prisma.lessonSlot.findUnique({
      where: { id: slotId },
      include: {
        _count: {
          select: {
            bookings: {
              where: { status: { in: ["CONFIRMED", "PENDING_PAYMENT"] } },
            },
          },
        },
      },
    });

    if (!slot || slot.status !== "SCHEDULED") {
      return { available: false, spotsLeft: 0 };
    }

    const confirmedCount = slot._count.bookings;
    const spotsLeft = slot.maxRiders - confirmedCount;

    return { available: spotsLeft > 0, spotsLeft };
  }

  /**
   * Create a booking in PENDING_PAYMENT state.
   * The booking is only confirmed via the Stripe webhook.
   */
  static async createPendingBooking(params: {
    memberId: string;
    slotId: string;
    paymentMethod: PaymentMethod;
    stripePaymentIntentId?: string;
    memberPackageId?: string;
    voucherId?: string;
    discountInPence?: number;
  }) {
    const { memberId, slotId, paymentMethod, stripePaymentIntentId, memberPackageId, voucherId, discountInPence } = params;

    const slot = await prisma.lessonSlot.findUnique({
      where: { id: slotId },
      include: { instructor: true },
    });

    if (!slot) throw new Error("Slot not found");

    const { available } = await this.checkAvailability(slotId);
    if (!available) throw new Error("No availability on this slot");

    const amountInPence = slot.priceInPence - (discountInPence ?? 0);

    // Handle package usage
    let packageUsageId: string | undefined;
    if (paymentMethod === "PACKAGE" && memberPackageId) {
      const memberPackage = await prisma.memberPackage.findFirst({
        where: {
          id: memberPackageId,
          memberId,
          lessonsRemaining: { gt: 0 },
          expiresAt: { gt: new Date() },
          paidAt: { not: null },
        },
      });
      if (!memberPackage) throw new Error("Package not available or expired");

      const usage = await prisma.packageUsage.create({
        data: { memberPackageId },
      });
      packageUsageId = usage.id;

      await prisma.memberPackage.update({
        where: { id: memberPackageId },
        data: { lessonsRemaining: { decrement: 1 } },
      });
    }

    const booking = await prisma.booking.create({
      data: {
        bookingRef: generateBookingRef(),
        memberId,
        slotId,
        instructorId: slot.instructorId,
        status: paymentMethod === "PACKAGE" || paymentMethod === "COMPLIMENTARY"
          ? "CONFIRMED"
          : "PENDING_PAYMENT",
        amountInPence: paymentMethod === "PACKAGE" ? 0 : amountInPence,
        paymentMethod,
        stripePaymentIntentId,
        packageUsageId,
        voucherId,
        discountInPence: discountInPence ?? 0,
        paidAt: paymentMethod === "PACKAGE" ? new Date() : undefined,
      },
    });

    return booking;
  }

  /**
   * Confirm a booking after Stripe payment succeeds.
   * Called ONLY from the Stripe webhook handler.
   */
  static async confirmBooking(stripePaymentIntentId: string, stripeChargeId?: string) {
    const booking = await prisma.booking.findUnique({
      where: { stripePaymentIntentId },
    });

    if (!booking) throw new Error("Booking not found for payment intent");
    if (booking.status === "CONFIRMED") return booking; // idempotent

    return prisma.booking.update({
      where: { id: booking.id },
      data: {
        status: "CONFIRMED",
        paidAt: new Date(),
        stripeChargeId,
      },
    });
  }

  /**
   * Cancel a booking with refund calculation.
   */
  static async cancelBooking(params: {
    bookingId: string;
    cancelledBy: string;
    reason?: string;
    refundAmountInPence?: number;
    stripeRefundId?: string;
  }) {
    const { bookingId, cancelledBy, reason, refundAmountInPence, stripeRefundId } = params;

    const booking = await prisma.booking.findUnique({ where: { id: bookingId } });
    if (!booking) throw new Error("Booking not found");

    const updated = await prisma.booking.update({
      where: { id: bookingId },
      data: {
        status: refundAmountInPence ? "REFUNDED" : "CANCELLED",
        cancelledAt: new Date(),
        cancelledBy,
        cancellationReason: reason,
        refundInPence: refundAmountInPence,
        refundedAt: refundAmountInPence ? new Date() : undefined,
        stripeRefundId,
      },
    });

    // Return package credit if paid by package
    if (booking.paymentMethod === "PACKAGE" && booking.packageUsageId) {
      const usage = await prisma.packageUsage.findUnique({
        where: { id: booking.packageUsageId },
      });
      if (usage) {
        await prisma.memberPackage.update({
          where: { id: usage.memberPackageId },
          data: { lessonsRemaining: { increment: 1 } },
        });
      }
    }

    return updated;
  }

  /**
   * Calculate refund amount based on cancellation policy.
   */
  static async calculateCancellationRefund(
    bookingId: string
  ): Promise<CancellationPreview> {
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: { slot: true },
    });

    if (!booking) throw new Error("Booking not found");

    if (booking.status !== "CONFIRMED") {
      return {
        canCancel: booking.status === "PENDING_PAYMENT",
        refundPercentage: 0,
        refundAmountInPence: 0,
        policyDescription: "This booking cannot be cancelled.",
      };
    }

    const hoursUntilLesson =
      (booking.slot.startDateTime.getTime() - Date.now()) / (1000 * 60 * 60);

    if (hoursUntilLesson < 0) {
      return {
        canCancel: false,
        refundPercentage: 0,
        refundAmountInPence: 0,
        policyDescription: "The lesson has already passed.",
      };
    }

    let refundPercentage: number;
    let policyDescription: string;

    if (hoursUntilLesson >= CANCELLATION_POLICY.FULL_REFUND_HOURS) {
      refundPercentage = 100;
      policyDescription = `Full refund — cancelled more than ${CANCELLATION_POLICY.FULL_REFUND_HOURS} hours before the lesson.`;
    } else if (hoursUntilLesson >= CANCELLATION_POLICY.PARTIAL_REFUND_HOURS) {
      refundPercentage = CANCELLATION_POLICY.PARTIAL_REFUND_PERCENTAGE;
      policyDescription = `${CANCELLATION_POLICY.PARTIAL_REFUND_PERCENTAGE}% refund — cancelled between ${CANCELLATION_POLICY.PARTIAL_REFUND_HOURS} and ${CANCELLATION_POLICY.FULL_REFUND_HOURS} hours before the lesson.`;
    } else {
      refundPercentage = CANCELLATION_POLICY.NO_REFUND_PERCENTAGE;
      policyDescription = `No refund — cancelled less than ${CANCELLATION_POLICY.PARTIAL_REFUND_HOURS} hours before the lesson.`;
    }

    const refundAmountInPence = Math.round(
      (booking.amountInPence * refundPercentage) / 100
    );

    return {
      canCancel: true,
      refundPercentage,
      refundAmountInPence,
      policyDescription,
    };
  }
}
