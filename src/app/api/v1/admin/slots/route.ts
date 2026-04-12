import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createSlotSchema } from "@/lib/validations/slot";
import type { ApiResponse } from "@/types";

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user || !["ADMIN", "OWNER"].includes(session.user.role)) {
    return NextResponse.json<ApiResponse>({
      success: false,
      error: { code: "UNAUTHORIZED", message: "Admin access required." },
    }, { status: 403 });
  }

  const body = await request.json();
  const parsed = createSlotSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json<ApiResponse>({
      success: false,
      error: { code: "VALIDATION_ERROR", message: parsed.error.issues[0]?.message ?? "Invalid input" },
    }, { status: 400 });
  }

  const { lessonTypeId, instructorId, startDateTime, maxRiders, priceOverrideInPence, notes, horseIds } = parsed.data;

  const lessonType = await prisma.lessonType.findUnique({ where: { id: lessonTypeId } });
  if (!lessonType) {
    return NextResponse.json<ApiResponse>({
      success: false,
      error: { code: "NOT_FOUND", message: "Lesson type not found." },
    }, { status: 404 });
  }

  const start = new Date(startDateTime);
  const end = new Date(start.getTime() + lessonType.durationMinutes * 60 * 1000);

  const slot = await prisma.lessonSlot.create({
    data: {
      lessonTypeId,
      instructorId,
      startDateTime: start,
      endDateTime: end,
      maxRiders: maxRiders ?? lessonType.maxRiders,
      priceInPence: priceOverrideInPence ?? lessonType.priceInPence,
      notes,
      ...(horseIds?.length && {
        horseAssignments: {
          create: horseIds.map((horseId) => ({ horseId })),
        },
      }),
    },
  });

  // Audit log
  await prisma.auditLog.create({
    data: {
      actorId: session.user.id,
      action: "slot.created",
      entityType: "LessonSlot",
      entityId: slot.id,
      after: { lessonTypeId, instructorId, startDateTime, maxRiders },
    },
  });

  return NextResponse.json<ApiResponse<{ slotId: string }>>({
    success: true,
    data: { slotId: slot.id },
  }, { status: 201 });
}
