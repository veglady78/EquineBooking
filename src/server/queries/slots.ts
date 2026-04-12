import { prisma } from "@/lib/prisma";

export async function getAvailableSlots(filters?: {
  fromDate?: Date;
  toDate?: Date;
  category?: string;
  instructorId?: string;
  riderLevel?: string;
}) {
  const now = new Date();
  return prisma.lessonSlot.findMany({
    where: {
      status: "SCHEDULED",
      startDateTime: {
        gte: filters?.fromDate ?? now,
        ...(filters?.toDate && { lte: filters.toDate }),
      },
      ...(filters?.category && {
        lessonType: { lessonCategory: filters.category as never },
      }),
      ...(filters?.instructorId && { instructorId: filters.instructorId }),
      ...(filters?.riderLevel && {
        lessonType: { allowedLevels: { has: filters.riderLevel as never } },
      }),
    },
    include: {
      lessonType: true,
      instructor: { include: { user: true } },
      horseAssignments: { include: { horse: true } },
      _count: {
        select: {
          bookings: { where: { status: { in: ["CONFIRMED", "PENDING_PAYMENT"] } } },
        },
      },
    },
    orderBy: { startDateTime: "asc" },
  });
}

export async function getSlotById(slotId: string) {
  return prisma.lessonSlot.findUnique({
    where: { id: slotId },
    include: {
      lessonType: true,
      instructor: { include: { user: true } },
      horseAssignments: { include: { horse: true } },
      bookings: {
        where: { status: { in: ["CONFIRMED", "PENDING_PAYMENT"] } },
        include: { member: { include: { user: true } }, horseAssignment: { include: { horse: true } } },
      },
    },
  });
}

export async function getAllSlots(filters?: {
  fromDate?: Date;
  toDate?: Date;
  instructorId?: string;
  status?: string;
}) {
  return prisma.lessonSlot.findMany({
    where: {
      ...(filters?.fromDate && { startDateTime: { gte: filters.fromDate } }),
      ...(filters?.toDate && { startDateTime: { lte: filters.toDate } }),
      ...(filters?.instructorId && { instructorId: filters.instructorId }),
      ...(filters?.status && { status: filters.status as never }),
    },
    include: {
      lessonType: true,
      instructor: { include: { user: true } },
      _count: {
        select: {
          bookings: { where: { status: { in: ["CONFIRMED", "PENDING_PAYMENT"] } } },
        },
      },
    },
    orderBy: { startDateTime: "asc" },
  });
}
