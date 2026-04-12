import { getAllBookings } from "@/server/queries/bookings";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDateTime, formatCurrency } from "@/lib/utils";
import { BOOKING_STATUS_LABELS } from "@/lib/constants";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "All Bookings" };

const statusVariant: Record<string, "default" | "secondary" | "destructive" | "warning"> = {
  CONFIRMED: "default",
  PENDING_PAYMENT: "warning",
  CANCELLED: "secondary",
  COMPLETED: "secondary",
  NO_SHOW: "destructive",
  REFUNDED: "secondary",
};

export default async function AdminBookingsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; instructor?: string }>;
}) {
  const params = await searchParams;
  const bookings = await getAllBookings({
    status: params.status,
    instructorId: params.instructor,
    limit: 100,
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-stone-900">Bookings</h1>
        <div className="flex gap-2">
          {["", "CONFIRMED", "PENDING_PAYMENT", "CANCELLED", "COMPLETED"].map((status) => (
            <Link key={status} href={status ? `/admin/bookings?status=${status}` : "/admin/bookings"}>
              <Badge
                variant={
                  (params.status ?? "") === status ? "default" : "secondary"
                }
                className="cursor-pointer px-3 py-1"
              >
                {status ? BOOKING_STATUS_LABELS[status] : "All"}
              </Badge>
            </Link>
          ))}
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            {bookings.length} booking{bookings.length !== 1 ? "s" : ""}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-stone-100 text-left text-stone-500 bg-stone-50">
                  <th className="px-6 py-3 font-medium">Ref</th>
                  <th className="px-4 py-3 font-medium">Member</th>
                  <th className="px-4 py-3 font-medium">Lesson</th>
                  <th className="px-4 py-3 font-medium">Date</th>
                  <th className="px-4 py-3 font-medium">Instructor</th>
                  <th className="px-4 py-3 font-medium">Amount</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-50">
                {bookings.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-6 py-12 text-center text-stone-400">
                      No bookings found
                    </td>
                  </tr>
                ) : (
                  bookings.map((booking) => (
                    <tr key={booking.id} className="hover:bg-stone-50">
                      <td className="px-6 py-4 font-mono text-xs text-stone-500">
                        {booking.bookingRef}
                      </td>
                      <td className="px-4 py-4 font-medium text-stone-900">
                        {booking.member.user.name}
                        <div className="text-xs text-stone-400">{booking.member.user.email}</div>
                      </td>
                      <td className="px-4 py-4 text-stone-600">
                        {booking.slot.lessonType.name}
                      </td>
                      <td className="px-4 py-4 text-stone-500 whitespace-nowrap">
                        {formatDateTime(booking.slot.startDateTime)}
                      </td>
                      <td className="px-4 py-4 text-stone-500">
                        {booking.slot.instructor.user.name}
                      </td>
                      <td className="px-4 py-4 font-medium">
                        {booking.amountInPence === 0
                          ? <span className="text-amber-600">Package</span>
                          : formatCurrency(booking.amountInPence)
                        }
                      </td>
                      <td className="px-4 py-4">
                        <Badge variant={statusVariant[booking.status] ?? "secondary"}>
                          {BOOKING_STATUS_LABELS[booking.status]}
                        </Badge>
                      </td>
                      <td className="px-4 py-4">
                        <Link href={`/admin/bookings/${booking.id}`}>
                          <Button variant="ghost" size="sm">View</Button>
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
