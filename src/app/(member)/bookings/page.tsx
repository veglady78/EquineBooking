import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { getMemberByUserId } from "@/server/queries/members";
import { getMemberAllBookings } from "@/server/queries/bookings";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CalendarDays, ArrowRight } from "lucide-react";
import { formatDateTime, formatCurrency } from "@/lib/utils";
import { BOOKING_STATUS_LABELS } from "@/lib/constants";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "My Bookings" };

const statusVariant: Record<string, "default" | "secondary" | "destructive" | "warning"> = {
  CONFIRMED: "default",
  PENDING_PAYMENT: "warning",
  CANCELLED: "secondary",
  COMPLETED: "secondary",
  NO_SHOW: "destructive",
  REFUNDED: "secondary",
};

export default async function BookingsPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const member = await getMemberByUserId(session.user.id);
  if (!member) redirect("/dashboard");

  const bookings = await getMemberAllBookings(member.id);

  const upcoming = bookings.filter(
    (b) =>
      ["CONFIRMED", "PENDING_PAYMENT"].includes(b.status) &&
      new Date(b.slot.startDateTime) > new Date()
  );
  const past = bookings.filter(
    (b) =>
      b.status === "COMPLETED" ||
      (["CONFIRMED"].includes(b.status) && new Date(b.slot.startDateTime) <= new Date())
  );
  const cancelled = bookings.filter((b) =>
    ["CANCELLED", "REFUNDED", "NO_SHOW"].includes(b.status)
  );

  function BookingList({ items }: { items: typeof bookings }) {
    if (items.length === 0) {
      return (
        <div className="text-center py-12 text-stone-400">
          <CalendarDays className="h-10 w-10 mx-auto mb-3 opacity-30" />
          <p className="text-sm">No bookings here</p>
        </div>
      );
    }

    return (
      <div className="space-y-3">
        {items.map((booking) => (
          <Link
            key={booking.id}
            href={`/bookings/${booking.id}`}
            className="flex items-center justify-between p-4 rounded-lg border border-stone-200 hover:border-emerald-300 hover:bg-emerald-50/50 transition-colors"
          >
            <div className="flex items-center gap-4">
              <div className="text-center w-12 shrink-0">
                <p className="text-xs text-stone-500 uppercase font-medium">
                  {new Date(booking.slot.startDateTime).toLocaleDateString("en-GB", { month: "short" })}
                </p>
                <p className="text-xl font-bold text-stone-900">
                  {new Date(booking.slot.startDateTime).getDate()}
                </p>
              </div>
              <div>
                <p className="font-medium text-stone-900">{booking.slot.lessonType.name}</p>
                <p className="text-sm text-stone-500">
                  {formatDateTime(booking.slot.startDateTime)} &middot; {booking.slot.instructor.user.name}
                </p>
                <p className="text-sm font-medium text-stone-700">{formatCurrency(booking.amountInPence)}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Badge variant={statusVariant[booking.status] ?? "secondary"}>
                {BOOKING_STATUS_LABELS[booking.status]}
              </Badge>
              <ArrowRight className="h-4 w-4 text-stone-400" />
            </div>
          </Link>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-stone-900">My Bookings</h1>
        <Link href="/lessons">
          <Button>Book a lesson</Button>
        </Link>
      </div>

      {/* Tabs as sections */}
      <section>
        <h2 className="text-base font-semibold text-stone-700 mb-3">
          Upcoming <span className="text-stone-400 font-normal">({upcoming.length})</span>
        </h2>
        <BookingList items={upcoming} />
      </section>

      <section>
        <h2 className="text-base font-semibold text-stone-700 mb-3">
          Past <span className="text-stone-400 font-normal">({past.length})</span>
        </h2>
        <BookingList items={past} />
      </section>

      <section>
        <h2 className="text-base font-semibold text-stone-700 mb-3">
          Cancelled / Refunded <span className="text-stone-400 font-normal">({cancelled.length})</span>
        </h2>
        <BookingList items={cancelled} />
      </section>
    </div>
  );
}
