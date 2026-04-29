import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createLorryCheckSchema } from "@/lib/validations/lorry";
import { listLorryChecks } from "@/server/queries/lorryChecks";
import { getIsoWeek } from "@/lib/isoWeek";
import type { ApiResponse } from "@/types";

const TRANSPORT_ROLES = [
  "TRANSPORT_DRIVER",
  "TRANSPORT_MANAGER",
  "ADMIN",
  "OWNER",
];

function requireAuthed(role: string | undefined) {
  if (!role) {
    return {
      ok: false as const,
      response: NextResponse.json<ApiResponse>(
        {
          success: false,
          error: { code: "UNAUTHORIZED", message: "You must be logged in." },
        },
        { status: 401 }
      ),
    };
  }
  if (!TRANSPORT_ROLES.includes(role)) {
    return {
      ok: false as const,
      response: NextResponse.json<ApiResponse>(
        { success: false, error: { code: "FORBIDDEN", message: "Not allowed." } },
        { status: 403 }
      ),
    };
  }
  return { ok: true as const };
}

export async function GET(request: Request) {
  const session = await auth();
  const gate = requireAuthed(session?.user?.role);
  if (!gate.ok) return gate.response;

  const url = new URL(request.url);
  const params = url.searchParams;

  const isoYearStr = params.get("isoYear");
  const isoWeekStr = params.get("isoWeek");
  const hasDamageStr = params.get("hasDamage");

  const checks = await listLorryChecks({
    lorryId: params.get("lorryId") ?? undefined,
    recordedById: params.get("recordedById") ?? undefined,
    search: params.get("q") ?? undefined,
    isoYear: isoYearStr ? Number(isoYearStr) : undefined,
    isoWeek: isoWeekStr ? Number(isoWeekStr) : undefined,
    hasDamage:
      hasDamageStr === "true" ? true : hasDamageStr === "false" ? false : undefined,
  });

  return NextResponse.json<ApiResponse<typeof checks>>({
    success: true,
    data: checks,
  });
}

export async function POST(request: Request) {
  const session = await auth();
  const gate = requireAuthed(session?.user?.role);
  if (!gate.ok) return gate.response;

  const body = await request.json();
  const parsed = createLorryCheckSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json<ApiResponse>(
      {
        success: false,
        error: {
          code: "VALIDATION_ERROR",
          message: parsed.error.issues[0]?.message ?? "Invalid input",
        },
      },
      { status: 400 }
    );
  }

  const input = parsed.data;
  const lorry = await prisma.lorry.findUnique({ where: { id: input.lorryId } });
  if (!lorry || !lorry.isActive) {
    return NextResponse.json<ApiResponse>(
      {
        success: false,
        error: { code: "LORRY_NOT_FOUND", message: "Lorry not found." },
      },
      { status: 404 }
    );
  }

  // A check missing photos for a damage report is suspicious — require at
  // least one photo when damage is reported.
  if (input.hasDamage && input.photos.length === 0) {
    return NextResponse.json<ApiResponse>(
      {
        success: false,
        error: {
          code: "PHOTO_REQUIRED",
          message: "At least one photo is required when reporting damage.",
        },
      },
      { status: 400 }
    );
  }

  const now = new Date();
  const week = getIsoWeek(now);
  const isoYear = input.isoYear ?? week.isoYear;
  const isoWeek = input.isoWeek ?? week.isoWeek;

  // Idempotency: one check per lorry per ISO week. If the user is re-submitting
  // (e.g. lost connection) the unique index will throw — convert to 409.
  try {
    const created = await prisma.lorryWeeklyCheck.create({
      data: {
        lorryId: input.lorryId,
        recordedById: session!.user.id,
        isoYear,
        isoWeek,
        hasDamage: input.hasDamage,
        severity: input.hasDamage ? input.severity : "NONE",
        damageNotes: input.damageNotes,
        location: input.location,
        odometerKm: input.odometerKm,
        photos: {
          create: input.photos.map((p) => ({
            dataUrl: p.dataUrl,
            caption: p.caption,
            sizeBytes: p.dataUrl.length,
          })),
        },
      },
      include: { photos: true, lorry: true },
    });

    return NextResponse.json<ApiResponse<typeof created>>({
      success: true,
      data: created,
    });
  } catch (error: unknown) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      (error as { code: string }).code === "P2002"
    ) {
      return NextResponse.json<ApiResponse>(
        {
          success: false,
          error: {
            code: "ALREADY_RECORDED",
            message:
              "A weekly check for this lorry has already been recorded this week.",
          },
        },
        { status: 409 }
      );
    }
    console.error("Lorry check error:", error);
    return NextResponse.json<ApiResponse>(
      {
        success: false,
        error: {
          code: "CHECK_FAILED",
          message: "Failed to save weekly check. Please try again.",
        },
      },
      { status: 500 }
    );
  }
}
