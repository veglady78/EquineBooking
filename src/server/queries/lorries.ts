import { prisma } from "@/lib/prisma";
import type { Prisma } from "@prisma/client";

export async function listActiveLorries() {
  return prisma.lorry.findMany({
    where: { isActive: true },
    orderBy: { registration: "asc" },
  });
}

export async function getLorryById(id: string) {
  return prisma.lorry.findUnique({ where: { id } });
}

export async function getLorryByRegistration(registration: string) {
  return prisma.lorry.findUnique({
    where: { registration: registration.toUpperCase() },
  });
}

export async function createLorry(input: Prisma.LorryCreateInput) {
  return prisma.lorry.create({ data: input });
}
