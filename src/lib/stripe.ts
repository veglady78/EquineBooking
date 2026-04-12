import Stripe from "stripe";

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2026-03-25.dahlia",
  typescript: true,
});

export function formatAmountForStripe(amountInPence: number): number {
  return amountInPence; // already in pence (Stripe uses smallest unit)
}

export function formatAmountFromStripe(amountInPence: number): number {
  return amountInPence;
}
