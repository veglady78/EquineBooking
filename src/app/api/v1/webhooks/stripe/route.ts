import { NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { BookingService } from "@/server/services/BookingService";
import { STRIPE_WEBHOOK_SECRET } from "@/lib/constants";
import { prisma } from "@/lib/prisma";

// CRITICAL: Disable body parsing — Stripe needs the raw body for signature verification
export const config = { api: { bodyParser: false } };

export async function POST(request: Request) {
  // Read raw body as text — do NOT use request.json()
  const rawBody = await request.text();
  const signature = request.headers.get("stripe-signature");

  if (!signature) {
    return NextResponse.json({ error: "Missing stripe-signature header" }, { status: 400 });
  }

  let event: ReturnType<typeof stripe.webhooks.constructEvent>;

  try {
    event = stripe.webhooks.constructEvent(rawBody, signature, STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.error("Webhook signature verification failed:", err);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  // Handle events
  try {
    switch (event.type) {
      case "payment_intent.succeeded": {
        const paymentIntent = event.data.object;
        const chargeId = typeof paymentIntent.latest_charge === "string"
          ? paymentIntent.latest_charge
          : paymentIntent.latest_charge?.id;

        await BookingService.confirmBooking(paymentIntent.id, chargeId);

        // Log audit
        await prisma.auditLog.create({
          data: {
            action: "booking.payment_confirmed",
            entityType: "Booking",
            entityId: paymentIntent.id,
            after: { stripePaymentIntentId: paymentIntent.id, chargeId },
          },
        });
        break;
      }

      case "payment_intent.payment_failed": {
        const paymentIntent = event.data.object;

        // Cancel the pending booking
        const booking = await prisma.booking.findUnique({
          where: { stripePaymentIntentId: paymentIntent.id },
        });

        if (booking && booking.status === "PENDING_PAYMENT") {
          await prisma.booking.update({
            where: { id: booking.id },
            data: {
              status: "CANCELLED",
              cancelledAt: new Date(),
              cancellationReason: "Payment failed",
            },
          });
        }
        break;
      }

      case "charge.refunded": {
        // Handled by our refund API — no action needed here
        break;
      }

      default:
        // Ignore unhandled event types
        break;
    }
  } catch (error) {
    console.error(`Error processing webhook event ${event.type}:`, error);
    // Return 500 so Stripe retries
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}
