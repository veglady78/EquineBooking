import { prisma } from "@/lib/prisma";

export async function getMemberUpcomingBookings(memberId: string) {
  return prisma.booking.findMany({
    where: {
      memberId,
      status: { in: ["CONFIRMED", "PENDING_PAYMENT"] },
      slot: { startDateTime: { gt: new Date() } },
    },
    include: {
      slot: { include: { lessonType: true, instructor: { include: { user: true } } } },
      horseAssignment: { include: { horse: true } },
    },
    orderBy: { slot: { startDateTime: "asc" } },
    take: 10,
  });
}

export async function getMemberAllBookings(memberId: string) {
  return prisma.booking.findMany({
    where: { memberId },
    include: {
      slot: { include: { lessonType: true, instructor: { include: { user: true } } } },
      horseAssignment: { include: { horse: true } },
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function getBookingById(bookingId: string) {
  return prisma.booking.findUnique({
    where: { id: bookingId },
    include: {
      member: { include: { user: true } },
      slot: {
        include: {
          lessonType: true,
          instructor: { include: { user: true } },
          horseAssignments: { include: { horse: true } },
        },
      },
      horseAssignment: { include: { horse: true } },
    },
  });
}

export async function getAllBookings(filters?: {
  status?: string;
  instructorId?: string;
  memberId?: string;
  fromDate?: Date;
  toDate?: Date;
  limit?: number;
  offset?: number;
}) {
  return prisma.booking.findMany({
    where: {
      ...(filters?.status && { status: filters.status as never }),
      ...(filters?.instructorId && { instructorId: filters.instructorId }),
      ...(filters?.memberId && { memberId: filters.memberId }),
      ...(filters?.fromDate || filters?.toDate
        ? {
            slot: {
              startDateTime: {
                ...(filters.fromDate && { gte: filters.fromDate }),
                ...(filters.toDate && { lte: filters.toDate }),
              },
            },
          }
        : {}),
    },
    include: {
      member: { include: { user: true } },
      slot: { include: { lessonType: true, instructor: { include: { user: true } } } },
      horseAssignment: { include: { horse: true } },
    },
    orderBy: { createdAt: "desc" },
    take: filters?.limit ?? 50,
    skip: filters?.offset ?? 0,
  });
}
