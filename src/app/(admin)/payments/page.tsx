import { getAllBookings } from "@/server/queries/bookings";
import { getRevenueSummary } from "@/server/queries/revenue";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatDateTime, formatCurrency } from "@/lib/utils";
import { PoundSterling } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Payments" };

export default async function AdminPaymentsPage() {
  const [bookings, summary] = await Promise.all([
    getAllBookings({ limit: 100 }),
    getRevenueSummary(),
  ]);

  const paidBookings = bookings.filter((b) =>
    ["CONFIRMED", "COMPLETED", "REFUNDED"].includes(b.status) &&
    (b.paidAt || b.amountInPence === 0)
  );

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-stone-900">Payments</h1>

      {/* Summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: "This Month", value: formatCurrency(summary.thisMonth.revenue), sub: `${summary.thisMonth.bookings} bookings` },
          { label: "Last Month", value: formatCurrency(summary.lastMonth.revenue), sub: `${summary.lastMonth.bookings} bookings` },
          { label: "This Week", value: formatCurrency(summary.thisWeek.revenue), sub: `${summary.thisWeek.bookings} bookings` },
          { label: "All Time", value: formatCurrency(summary.allTime.revenue), sub: `${summary.allTime.bookings} bookings` },
        ].map(({ label, value, sub }) => (
          <Card key={label}>
            <CardContent className="pt-5">
              <div className="flex items-center gap-2 mb-1">
                <PoundSterling className="h-4 w-4 text-emerald-600" />
                <span className="text-xs text-stone-500 font-medium uppercase">{label}</span>
              </div>
              <p className="text-xl font-bold text-stone-900">{value}</p>
              <p className="text-xs text-stone-400">{sub}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Transactions */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Transaction History</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-stone-100 text-left text-stone-500 bg-stone-50">
                  <th className="px-6 py-3 font-medium">Date</th>
                  <th className="px-4 py-3 font-medium">Member</th>
                  <th className="px-4 py-3 font-medium">Description</th>
                  <th className="px-4 py-3 font-medium">Method</th>
                  <th className="px-4 py-3 font-medium">Amount</th>
                  <th className="px-4 py-3 font-medium">Refund</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-50">
                {paidBookings.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-stone-400">
                      No transactions yet
                    </td>
                  </tr>
                ) : (
                  paidBookings.map((booking) => (
                    <tr key={booking.id} className="hover:bg-stone-50">
                      <td className="px-6 py-4 text-stone-500 whitespace-nowrap">
                        {booking.paidAt ? formatDateTime(booking.paidAt) : "—"}
                      </td>
                      <td className="px-4 py-4 font-medium text-stone-900">
                        {booking.member.user.name}
                      </td>
                      <td className="px-4 py-4 text-stone-600">
                        {booking.slot.lessonType.name}
                        <div className="text-xs text-stone-400">{formatDateTime(booking.slot.startDateTime)}</div>
                      </td>
                      <td className="px-4 py-4">
                        <Badge variant="outline" className="capitalize text-xs">
                          {booking.paymentMethod.toLowerCase()}
                        </Badge>
                      </td>
                      <td className="px-4 py-4 font-semibold text-stone-900">
                        {booking.amountInPence === 0
                          ? <span className="text-amber-600 font-medium">Package</span>
                          : formatCurrency(booking.amountInPence)
                        }
                      </td>
                      <td className="px-4 py-4">
                        {booking.refundInPence ? (
                          <span className="text-red-600 font-medium">
                            -{formatCurrency(booking.refundInPence)}
                          </span>
                        ) : "—"}
                      </td>
                      <td className="px-4 py-4">
                        <Badge variant={booking.status === "REFUNDED" ? "destructive" : "default"}>
                          {booking.status}
                        </Badge>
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
