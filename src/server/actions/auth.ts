"use server";

import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { registerSchema } from "@/lib/validations/user";
import type { z } from "zod";

export async function registerUser(
  data: z.infer<typeof registerSchema>
): Promise<{ success: boolean; error?: string }> {
  const parsed = registerSchema.safeParse(data);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message };
  }

  const { email, password, name, riderLevel, phone } = parsed.data;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return { success: false, error: "An account with this email already exists." };
  }

  const hashedPassword = await bcrypt.hash(password, 12);

  await prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: {
        email,
        hashedPassword,
        name,
        phone,
        riderLevel: riderLevel as "BEGINNER" | "NOVICE" | "INTERMEDIATE" | "ADVANCED" | "PROFESSIONAL",
        role: "MEMBER",
      },
    });

    await tx.member.create({
      data: { userId: user.id },
    });

    await tx.notificationPreference.create({
      data: { userId: user.id },
    });
  });

  return { success: true };
}
