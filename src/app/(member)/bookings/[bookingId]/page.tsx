import { auth } from "@/lib/auth";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { getBookingById } from "@/server/queries/bookings";
import { getMemberByUserId } from "@/server/queries/members";
import { BookingService } from "@/server/services/BookingService";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Clock, User, PawPrint, CreditCard, Receipt } from "lucide-react";
import { formatDateTime, formatCurrency } from "@/lib/utils";
import { BOOKING_STATUS_LABELS, LESSON_CATEGORY_LABELS } from "@/lib/constants";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Booking Details" };

export default async function BookingDetailPage({
  params,
}: {
  params: Promise<{ bookingId: string }>;
}) {
  const { bookingId } = await params;
  const session = await auth();
  if (!session?.user) redirect("/login");

  const member = await getMemberByUserId(session.user.id);
  if (!member) redirect("/dashboard");

  const booking = await getBookingById(bookingId);
  if (!booking || booking.memberId !== member.id) notFound();

  const cancellationPreview = await BookingService.calculateCancellationRefund(bookingId);

  return (
    <div className="max-w-2xl space-y-6">
      <Link
        href="/bookings"
        className="inline-flex items-center gap-1 text-sm text-stone-500 hover:text-stone-700"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to bookings
      </Link>

      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-stone-900">{booking.slot.lessonType.name}</h1>
          <p className="text-stone-500 text-sm mt-1">Ref: {booking.bookingRef}</p>
        </div>
        <Badge variant={booking.status === "CONFIRMED" ? "default" : "secondary"}>
          {BOOKING_STATUS_LABELS[booking.status]}
        </Badge>
      </div>

      {/* Lesson details */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Lesson Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div className="flex items-center gap-2 text-stone-600">
            <Clock className="h-4 w-4 text-stone-400" />
            <span>
              {formatDateTime(booking.slot.startDateTime)} ({booking.slot.lessonType.durationMinutes} min)
            </span>
          </div>
          <div className="flex items-center gap-2 text-stone-600">
            <User className="h-4 w-4 text-stone-400" />
            <span>{booking.slot.instructor.user.name}</span>
          </div>
          <div className="flex items-center gap-2 text-stone-600">
            <span className="text-stone-400 text-xs font-medium uppercase">Type</span>
            <span>{LESSON_CATEGORY_LABELS[booking.slot.lessonType.lessonCategory]}</span>
          </div>
          {booking.horseAssignment && (
            <div className="flex items-center gap-2 text-stone-600">
              <PawPrint className="h-4 w-4 text-stone-400" />
              <span>Horse: {booking.horseAssignment.horse.name}</span>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Payment details */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Payment</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-stone-600">
              <CreditCard className="h-4 w-4 text-stone-400" />
              Amount paid
            </span>
            <span className="font-semibold">{formatCurrency(booking.amountInPence)}</span>
          </div>
          <div className="flex items-center justify-between text-stone-500">
            <span>Payment method</span>
            <span className="capitalize">{booking.paymentMethod.toLowerCase()}</span>
          </div>
          {booking.paidAt && (
            <div className="flex items-center justify-between text-stone-500">
              <span>Paid on</span>
              <span>{formatDateTime(booking.paidAt)}</span>
            </div>
          )}
          {booking.refundInPence && (
            <div className="flex items-center justify-between text-emerald-700">
              <span className="flex items-center gap-2">
                <Receipt className="h-4 w-4" />
                Refunded
              </span>
              <span className="font-semibold">{formatCurrency(booking.refundInPence)}</span>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Cancel button */}
      {cancellationPreview.canCancel && (
        <Card className="border-amber-200 bg-amber-50">
          <CardContent className="pt-6">
            <p className="text-sm font-medium text-amber-800 mb-1">Cancel this booking?</p>
            <p className="text-sm text-amber-700 mb-4">{cancellationPreview.policyDescription}</p>
            <div className="flex gap-3">
              <Link href={`/bookings/${booking.id}/cancel`}>
                <Button variant="destructive" size="sm">
                  Cancel booking
                  {cancellationPreview.refundAmountInPence > 0 &&
                    ` (${formatCurrency(cancellationPreview.refundAmountInPence)} refund)`}
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
