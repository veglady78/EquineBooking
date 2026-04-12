import { getRevenueSummary, getMonthlyRevenue } from "@/server/queries/revenue";
import { getAllBookings } from "@/server/queries/bookings";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { RevenueChart } from "@/components/admin/RevenueChart";
import { TrendingUp, TrendingDown, Minus, Users, CalendarDays, PoundSterling, BookOpen } from "lucide-react";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import { BOOKING_STATUS_LABELS } from "@/lib/constants";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Admin Dashboard" };

export default async function AdminDashboardPage() {
  const [summary, monthlyRevenue, recentBookings, memberCount] = await Promise.all([
    getRevenueSummary(),
    getMonthlyRevenue(12),
    getAllBookings({ limit: 8 }),
    prisma.member.count(),
  ]);

  const revenueTrend =
    summary.lastMonth.revenue > 0
      ? ((summary.thisMonth.revenue - summary.lastMonth.revenue) / summary.lastMonth.revenue) * 100
      : 0;

  const kpis = [
    {
      title: "Revenue This Month",
      value: formatCurrency(summary.thisMonth.revenue),
      sub: `${summary.thisMonth.bookings} bookings`,
      icon: PoundSterling,
      trend: revenueTrend,
      color: "emerald",
    },
    {
      title: "Revenue This Week",
      value: formatCurrency(summary.thisWeek.revenue),
      sub: `${summary.thisWeek.bookings} bookings`,
      icon: TrendingUp,
      trend: null,
      color: "blue",
    },
    {
      title: "Active Members",
      value: memberCount.toLocaleString(),
      sub: "Total registered",
      icon: Users,
      trend: null,
      color: "purple",
    },
    {
      title: "Confirmed Bookings",
      value: summary.confirmedBookings.toLocaleString(),
      sub: `${summary.pendingBookings} pending payment`,
      icon: BookOpen,
      trend: null,
      color: "amber",
    },
  ];

  const colorMap: Record<string, string> = {
    emerald: "bg-emerald-100 text-emerald-700",
    blue: "bg-blue-100 text-blue-700",
    purple: "bg-purple-100 text-purple-700",
    amber: "bg-amber-100 text-amber-700",
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-stone-900">Dashboard</h1>
        <p className="text-stone-500 mt-1">Sherrifs Mountain Stables — overview</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map(({ title, value, sub, icon: Icon, trend, color }) => (
          <Card key={title}>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-3">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${colorMap[color]}`}>
                  <Icon className="h-5 w-5" />
                </div>
                {trend !== null && (
                  <div className={`flex items-center gap-1 text-xs font-medium ${trend > 0 ? "text-emerald-600" : trend < 0 ? "text-red-600" : "text-stone-400"}`}>
                    {trend > 0 ? <TrendingUp className="h-3 w-3" /> : trend < 0 ? <TrendingDown className="h-3 w-3" /> : <Minus className="h-3 w-3" />}
                    {Math.abs(trend).toFixed(1)}% vs last month
                  </div>
                )}
              </div>
              <p className="text-2xl font-bold text-stone-900">{value}</p>
              <p className="text-sm text-stone-500 mt-0.5">{sub}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Revenue Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Monthly Revenue — Last 12 Months</CardTitle>
        </CardHeader>
        <CardContent>
          <RevenueChart data={monthlyRevenue} />
        </CardContent>
      </Card>

      {/* Recent Bookings */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Bookings</CardTitle>
        </CardHeader>
        <CardContent>
          {recentBookings.length === 0 ? (
            <p className="text-stone-400 text-sm text-center py-8">No bookings yet</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-stone-100 text-left text-stone-500">
                    <th className="pb-3 font-medium">Member</th>
                    <th className="pb-3 font-medium">Lesson</th>
                    <th className="pb-3 font-medium">Date</th>
                    <th className="pb-3 font-medium">Amount</th>
                    <th className="pb-3 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-50">
                  {recentBookings.map((booking) => (
                    <tr key={booking.id} className="hover:bg-stone-50">
                      <td className="py-3 font-medium text-stone-900">
                        {booking.member.user.name}
                      </td>
                      <td className="py-3 text-stone-600">
                        {booking.slot.lessonType.name}
                      </td>
                      <td className="py-3 text-stone-500">
                        {formatDateTime(booking.slot.startDateTime)}
                      </td>
                      <td className="py-3 font-medium">
                        {formatCurrency(booking.amountInPence)}
                      </td>
                      <td className="py-3">
                        <Badge
                          variant={
                            booking.status === "CONFIRMED"
                              ? "default"
                              : booking.status === "PENDING_PAYMENT"
                              ? "warning"
                              : "secondary"
                          }
                        >
                          {BOOKING_STATUS_LABELS[booking.status]}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
