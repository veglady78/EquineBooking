import { stripe } from "@/lib/stripe";
import { prisma } from "@/lib/prisma";
import { APP_NAME } from "@/lib/constants";

export class PaymentService {
  /**
   * Create a Stripe Payment Intent for a lesson booking.
   * Returns clientSecret for use with Stripe Elements on the client.
   */
  static async createPaymentIntent(params: {
    amountInPence: number;
    slotId: string;
    memberId: string;
    memberEmail: string;
    idempotencyKey: string;
  }) {
    const { amountInPence, slotId, memberId, memberEmail, idempotencyKey } = params;

    const slot = await prisma.lessonSlot.findUnique({
      where: { id: slotId },
      include: { lessonType: true },
    });

    if (!slot) throw new Error("Slot not found");

    const paymentIntent = await stripe.paymentIntents.create(
      {
        amount: amountInPence,
        currency: "gbp",
        description: `${APP_NAME} — ${slot.lessonType.name}`,
        receipt_email: memberEmail,
        metadata: {
          slotId,
          memberId,
          lessonType: slot.lessonType.name,
          lessonDate: slot.startDateTime.toISOString(),
        },
        automatic_payment_methods: { enabled: true },
      },
      { idempotencyKey }
    );

    return {
      clientSecret: paymentIntent.client_secret!,
      paymentIntentId: paymentIntent.id,
    };
  }

  /**
   * Issue a refund via Stripe.
   */
  static async issueRefund(params: {
    stripeChargeId: string;
    amountInPence: number;
    reason?: string;
  }) {
    const { stripeChargeId, amountInPence, reason } = params;

    const refund = await stripe.refunds.create({
      charge: stripeChargeId,
      amount: amountInPence,
      reason: "requested_by_customer",
      metadata: { reason: reason ?? "cancellation" },
    });

    return refund;
  }
}
