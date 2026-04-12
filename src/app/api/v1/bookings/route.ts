import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";
import { BookingService } from "@/server/services/BookingService";
import { PaymentService } from "@/server/services/PaymentService";
import { getMemberByUserId } from "@/server/queries/members";
import { createBookingSchema } from "@/lib/validations/booking";
import { prisma } from "@/lib/prisma";
import type { ApiResponse } from "@/types";

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json<ApiResponse>({
      success: false,
      error: { code: "UNAUTHORIZED", message: "You must be logged in." },
    }, { status: 401 });
  }

  const body = await request.json();
  const parsed = createBookingSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json<ApiResponse>({
      success: false,
      error: { code: "VALIDATION_ERROR", message: parsed.error.issues[0]?.message ?? "Invalid input" },
    }, { status: 400 });
  }

  const { slotId, paymentMethod, memberPackageId } = parsed.data;

  const member = await getMemberByUserId(session.user.id);
  if (!member) {
    return NextResponse.json<ApiResponse>({
      success: false,
      error: { code: "NO_MEMBER", message: "Member profile not found." },
    }, { status: 404 });
  }

  // Check availability
  const { available } = await BookingService.checkAvailability(slotId);
  if (!available) {
    return NextResponse.json<ApiResponse>({
      success: false,
      error: { code: "SLOT_FULL", message: "This lesson is fully booked." },
    }, { status: 409 });
  }

  // Check for duplicate booking
  const existingBooking = await prisma.booking.findFirst({
    where: {
      memberId: member.id,
      slotId,
      status: { in: ["CONFIRMED", "PENDING_PAYMENT"] },
    },
  });
  if (existingBooking) {
    return NextResponse.json<ApiResponse>({
      success: false,
      error: { code: "ALREADY_BOOKED", message: "You have already booked this lesson." },
    }, { status: 409 });
  }

  try {
    if (paymentMethod === "PACKAGE") {
      // Book with package credit — no Stripe payment needed
      const booking = await BookingService.createPendingBooking({
        memberId: member.id,
        slotId,
        paymentMethod: "PACKAGE",
        memberPackageId,
      });

      return NextResponse.json<ApiResponse<{ bookingId: string }>>({
        success: true,
        data: { bookingId: booking.id },
      });
    }

    // Online payment: create booking in PENDING_PAYMENT state + Stripe Payment Intent
    const slot = await prisma.lessonSlot.findUnique({ where: { id: slotId } });
    if (!slot) throw new Error("Slot not found");

    // Create idempotency key to prevent double charges
    const idempotencyKey = `booking-${member.id}-${slotId}-${Date.now()}`;

    const { clientSecret, paymentIntentId } = await PaymentService.createPaymentIntent({
      amountInPence: slot.priceInPence,
      slotId,
      memberId: member.id,
      memberEmail: session.user.email,
      idempotencyKey,
    });

    const booking = await BookingService.createPendingBooking({
      memberId: member.id,
      slotId,
      paymentMethod: "ONLINE",
      stripePaymentIntentId: paymentIntentId,
    });

    return NextResponse.json<ApiResponse<{ bookingId: string; clientSecret: string }>>({
      success: true,
      data: { bookingId: booking.id, clientSecret },
    });
  } catch (error) {
    console.error("Booking error:", error);
    return NextResponse.json<ApiResponse>({
      success: false,
      error: { code: "BOOKING_FAILED", message: "Failed to create booking. Please try again." },
    }, { status: 500 });
  }
}

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json<ApiResponse>({
      success: false,
      error: { code: "UNAUTHORIZED", message: "You must be logged in." },
    }, { status: 401 });
  }

  const member = await getMemberByUserId(session.user.id);
  if (!member) return NextResponse.json<ApiResponse<[]>>({ success: true, data: [] });

  const bookings = await prisma.booking.findMany({
    where: { memberId: member.id },
    include: {
      slot: { include: { lessonType: true, instructor: { include: { user: true } } } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json<ApiResponse<typeof bookings>>({ success: true, data: bookings });
}
