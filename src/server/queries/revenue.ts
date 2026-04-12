import { prisma } from "@/lib/prisma";
import { startOfMonth, endOfMonth, subMonths, startOfWeek, endOfWeek, eachMonthOfInterval } from "date-fns";

export async function getRevenueSummary() {
  const now = new Date();
  const thisMonthStart = startOfMonth(now);
  const thisMonthEnd = endOfMonth(now);
  const lastMonthStart = startOfMonth(subMonths(now, 1));
  const lastMonthEnd = endOfMonth(subMonths(now, 1));

  const [thisMonth, lastMonth, thisWeek, allTime, totalBookings, pendingBookings] =
    await Promise.all([
      prisma.booking.aggregate({
        where: {
          status: { in: ["CONFIRMED", "COMPLETED"] },
          paidAt: { gte: thisMonthStart, lte: thisMonthEnd },
        },
        _sum: { amountInPence: true },
        _count: true,
      }),
      prisma.booking.aggregate({
        where: {
          status: { in: ["CONFIRMED", "COMPLETED"] },
          paidAt: { gte: lastMonthStart, lte: lastMonthEnd },
        },
        _sum: { amountInPence: true },
        _count: true,
      }),
      prisma.booking.aggregate({
        where: {
          status: { in: ["CONFIRMED", "COMPLETED"] },
          paidAt: {
            gte: startOfWeek(now, { weekStartsOn: 1 }),
            lte: endOfWeek(now, { weekStartsOn: 1 }),
          },
        },
        _sum: { amountInPence: true },
        _count: true,
      }),
      prisma.booking.aggregate({
        where: { status: { in: ["CONFIRMED", "COMPLETED"] }, paidAt: { not: null } },
        _sum: { amountInPence: true },
        _count: true,
      }),
      prisma.booking.count({ where: { status: "CONFIRMED" } }),
      prisma.booking.count({ where: { status: "PENDING_PAYMENT" } }),
    ]);

  return {
    thisMonth: {
      revenue: thisMonth._sum.amountInPence ?? 0,
      bookings: thisMonth._count,
    },
    lastMonth: {
      revenue: lastMonth._sum.amountInPence ?? 0,
      bookings: lastMonth._count,
    },
    thisWeek: {
      revenue: thisWeek._sum.amountInPence ?? 0,
      bookings: thisWeek._count,
    },
    allTime: {
      revenue: allTime._sum.amountInPence ?? 0,
      bookings: allTime._count,
    },
    confirmedBookings: totalBookings,
    pendingBookings,
  };
}

export async function getMonthlyRevenue(months = 12) {
  const now = new Date();
  const start = startOfMonth(subMonths(now, months - 1));

  const bookings = await prisma.booking.findMany({
    where: {
      status: { in: ["CONFIRMED", "COMPLETED"] },
      paidAt: { gte: start },
    },
    select: { paidAt: true, amountInPence: true },
  });

  const monthRange = eachMonthOfInterval({ start, end: endOfMonth(now) });

  return monthRange.map((monthDate) => {
    const monthStart = startOfMonth(monthDate);
    const monthEnd = endOfMonth(monthDate);
    const monthBookings = bookings.filter(
      (b) => b.paidAt && b.paidAt >= monthStart && b.paidAt <= monthEnd
    );

    return {
      month: monthDate.toISOString().slice(0, 7), // "2025-01"
      label: monthDate.toLocaleDateString("en-GB", { month: "short", year: "numeric" }),
      revenue: monthBookings.reduce((sum, b) => sum + b.amountInPence, 0),
      bookings: monthBookings.length,
    };
  });
}
