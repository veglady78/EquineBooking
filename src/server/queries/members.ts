import { prisma } from "@/lib/prisma";

export async function getMemberByUserId(userId: string) {
  return prisma.member.findUnique({
    where: { userId },
    include: {
      user: true,
      packages: {
        where: {
          lessonsRemaining: { gt: 0 },
          expiresAt: { gt: new Date() },
          paidAt: { not: null },
        },
        include: { package: true },
        orderBy: { expiresAt: "asc" },
      },
    },
  });
}

export async function getAllMembers(search?: string) {
  return prisma.member.findMany({
    where: {
      ...(search && {
        user: {
          OR: [
            { name: { contains: search, mode: "insensitive" } },
            { email: { contains: search, mode: "insensitive" } },
          ],
        },
      }),
      user: { deletedAt: null },
    },
    include: {
      user: true,
      _count: { select: { bookings: true } },
    },
    orderBy: { memberSince: "desc" },
  });
}
