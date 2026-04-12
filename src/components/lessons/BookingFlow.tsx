"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { loadStripe } from "@stripe/stripe-js";
import { Elements, PaymentElement, useStripe, useElements } from "@stripe/react-stripe-js";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2, CheckCircle, Package } from "lucide-react";
import { formatDateTime, formatCurrency } from "@/lib/utils";
import { NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY } from "@/lib/constants";

const stripePromise = loadStripe(NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY);

type Slot = {
  id: string;
  priceInPence: number;
  startDateTime: Date | string;
  endDateTime: Date | string;
  lessonType: { name: string; durationMinutes: number };
  instructor: { user: { name: string | null } };
};

type Member = {
  id: string;
  packages: Array<{
    id: string;
    lessonsRemaining: number;
    expiresAt: Date | string;
    package: { name: string };
  }>;
};

interface BookingFlowProps {
  slot: Slot;
  member: Member;
  userEmail: string;
}

function PaymentForm({
  clientSecret,
  bookingId,
  onSuccess,
}: {
  clientSecret: string;
  bookingId: string;
  onSuccess: () => void;
}) {
  const stripe = useStripe();
  const elements = useElements();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handlePay(e: React.FormEvent) {
    e.preventDefault();
    if (!stripe || !elements) return;
    setError("");
    setLoading(true);

    const { error: stripeError } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: `${window.location.origin}/bookings/${bookingId}?confirmed=1`,
      },
    });

    setLoading(false);
    if (stripeError) {
      setError(stripeError.message ?? "Payment failed. Please try again.");
    }
  }

  return (
    <form onSubmit={handlePay} className="space-y-4">
      <PaymentElement />
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-md">
          {error}
        </div>
      )}
      <Button type="submit" className="w-full" size="lg" disabled={!stripe || loading}>
        {loading && <Loader2 className="h-4 w-4 animate-spin" />}
        Pay {formatCurrency(0)}
      </Button>
    </form>
  );
}

export function BookingFlow({ slot, member, userEmail }: BookingFlowProps) {
  const router = useRouter();
  const [step, setStep] = useState<"choose" | "payment" | "confirmed">("choose");
  const [paymentMethod, setPaymentMethod] = useState<"ONLINE" | "PACKAGE">("ONLINE");
  const [selectedPackageId, setSelectedPackageId] = useState<string>("");
  const [clientSecret, setClientSecret] = useState<string>("");
  const [bookingId, setBookingId] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const availablePackages = member.packages.filter((p) => p.lessonsRemaining > 0);

  async function handleConfirm() {
    setError("");
    setLoading(true);

    const res = await fetch("/api/v1/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        slotId: slot.id,
        paymentMethod,
        memberPackageId: paymentMethod === "PACKAGE" ? selectedPackageId : undefined,
      }),
    });

    const data = await res.json();
    setLoading(false);

    if (!data.success) {
      setError(data.error?.message ?? "Booking failed. Please try again.");
      return;
    }

    setBookingId(data.data.bookingId);

    if (paymentMethod === "PACKAGE") {
      setStep("confirmed");
    } else {
      setClientSecret(data.data.clientSecret);
      setStep("payment");
    }
  }

  if (step === "confirmed") {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <CheckCircle className="h-14 w-14 text-emerald-600 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-stone-900 mb-2">Booking Confirmed!</h2>
          <p className="text-stone-500 mb-6">
            Your lesson has been booked for {formatDateTime(slot.startDateTime)}.
            You&apos;ll receive a confirmation email shortly.
          </p>
          <Button onClick={() => router.push(`/bookings/${bookingId}`)}>
            View Booking
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Lesson summary */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Lesson Summary</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-stone-600">
          <div className="flex justify-between">
            <span>{slot.lessonType.name}</span>
            <span className="font-semibold text-stone-900">{formatCurrency(slot.priceInPence)}</span>
          </div>
          <div className="flex justify-between text-stone-500">
            <span>{formatDateTime(slot.startDateTime)}</span>
            <span>{slot.lessonType.durationMinutes} min</span>
          </div>
          <div className="text-stone-500">Instructor: {slot.instructor.user.name}</div>
        </CardContent>
      </Card>

      {step === "choose" && (
        <>
          {/* Payment method selection */}
          {availablePackages.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Payment Method</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="ONLINE"
                    checked={paymentMethod === "ONLINE"}
                    onChange={() => setPaymentMethod("ONLINE")}
                    className="text-emerald-600"
                  />
                  <span className="text-sm font-medium">Pay by card — {formatCurrency(slot.priceInPence)}</span>
                </label>

                {availablePackages.map((pkg) => (
                  <label key={pkg.id} className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="PACKAGE"
                      checked={paymentMethod === "PACKAGE" && selectedPackageId === pkg.id}
                      onChange={() => {
                        setPaymentMethod("PACKAGE");
                        setSelectedPackageId(pkg.id);
                      }}
                      className="text-emerald-600"
                    />
                    <span className="text-sm font-medium flex items-center gap-2">
                      <Package className="h-3.5 w-3.5 text-amber-600" />
                      Use package credit — {pkg.package.name}
                      <Badge variant="warning">{pkg.lessonsRemaining} left</Badge>
                    </span>
                  </label>
                ))}
              </CardContent>
            </Card>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-md">
              {error}
            </div>
          )}

          <Button className="w-full" size="lg" onClick={handleConfirm} disabled={loading}>
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {paymentMethod === "PACKAGE" ? "Confirm Booking" : `Proceed to Payment — ${formatCurrency(slot.priceInPence)}`}
          </Button>
        </>
      )}

      {step === "payment" && clientSecret && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Card Payment</CardTitle>
          </CardHeader>
          <CardContent>
            <Elements stripe={stripePromise} options={{ clientSecret }}>
              <PaymentForm
                clientSecret={clientSecret}
                bookingId={bookingId}
                onSuccess={() => setStep("confirmed")}
              />
            </Elements>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
