import { prisma } from "@/lib/prisma";
import type { Prisma } from "@prisma/client";

export type LorryCheckListFilter = {
  lorryId?: string;
  recordedById?: string;
  isoYear?: number;
  isoWeek?: number;
  hasDamage?: boolean;
  search?: string; // matches lorry registration, fleet number or damage notes
  from?: Date;
  to?: Date;
};

export async function listLorryChecks(filter: LorryCheckListFilter = {}) {
  const where: Prisma.LorryWeeklyCheckWhereInput = {};

  if (filter.lorryId) where.lorryId = filter.lorryId;
  if (filter.recordedById) where.recordedById = filter.recordedById;
  if (filter.isoYear !== undefined) where.isoYear = filter.isoYear;
  if (filter.isoWeek !== undefined) where.isoWeek = filter.isoWeek;
  if (filter.hasDamage !== undefined) where.hasDamage = filter.hasDamage;

  if (filter.from || filter.to) {
    where.recordedAt = {};
    if (filter.from) where.recordedAt.gte = filter.from;
    if (filter.to) where.recordedAt.lte = filter.to;
  }

  if (filter.search) {
    const q = filter.search.trim();
    if (q.length > 0) {
      where.OR = [
        { lorry: { registration: { contains: q, mode: "insensitive" } } },
        { lorry: { fleetNumber: { contains: q, mode: "insensitive" } } },
        { damageNotes: { contains: q, mode: "insensitive" } },
        { location: { contains: q, mode: "insensitive" } },
      ];
    }
  }

  return prisma.lorryWeeklyCheck.findMany({
    where,
    include: {
      lorry: true,
      recordedBy: { select: { id: true, name: true, email: true } },
      photos: {
        select: {
          id: true,
          caption: true,
          mimeType: true,
          sizeBytes: true,
          createdAt: true,
        },
      },
    },
    orderBy: [{ recordedAt: "desc" }],
    take: 200,
  });
}

export async function getLorryCheckById(id: string) {
  return prisma.lorryWeeklyCheck.findUnique({
    where: { id },
    include: {
      lorry: true,
      recordedBy: { select: { id: true, name: true, email: true } },
      photos: true,
    },
  });
}

export async function findExistingCheck(
  lorryId: string,
  isoYear: number,
  isoWeek: number
) {
  return prisma.lorryWeeklyCheck.findUnique({
    where: { lorryId_isoYear_isoWeek: { lorryId, isoYear, isoWeek } },
  });
}
