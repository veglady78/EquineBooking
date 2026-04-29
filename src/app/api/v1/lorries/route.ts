import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createLorrySchema } from "@/lib/validations/lorry";
import { listActiveLorries } from "@/server/queries/lorries";
import type { ApiResponse } from "@/types";

const TRANSPORT_ROLES = [
  "TRANSPORT_DRIVER",
  "TRANSPORT_MANAGER",
  "ADMIN",
  "OWNER",
];
const MANAGER_ROLES = ["TRANSPORT_MANAGER", "ADMIN", "OWNER"];

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json<ApiResponse>(
      {
        success: false,
        error: { code: "UNAUTHORIZED", message: "You must be logged in." },
      },
      { status: 401 }
    );
  }
  if (!TRANSPORT_ROLES.includes(session.user.role)) {
    return NextResponse.json<ApiResponse>(
      {
        success: false,
        error: { code: "FORBIDDEN", message: "Not allowed." },
      },
      { status: 403 }
    );
  }

  const lorries = await listActiveLorries();
  return NextResponse.json<ApiResponse<typeof lorries>>({
    success: true,
    data: lorries,
  });
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json<ApiResponse>(
      {
        success: false,
        error: { code: "UNAUTHORIZED", message: "You must be logged in." },
      },
      { status: 401 }
    );
  }
  if (!MANAGER_ROLES.includes(session.user.role)) {
    return NextResponse.json<ApiResponse>(
      {
        success: false,
        error: {
          code: "FORBIDDEN",
          message: "Only transport managers can add lorries.",
        },
      },
      { status: 403 }
    );
  }

  const body = await request.json();
  const parsed = createLorrySchema.safeParse(body);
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

  const data = parsed.data;
  const existing = await prisma.lorry.findUnique({
    where: { registration: data.registration },
  });
  if (existing) {
    return NextResponse.json<ApiResponse>(
      {
        success: false,
        error: {
          code: "DUPLICATE",
          message: "A lorry with that registration already exists.",
        },
      },
      { status: 409 }
    );
  }

  const lorry = await prisma.lorry.create({ data });
  return NextResponse.json<ApiResponse<typeof lorry>>({
    success: true,
    data: lorry,
  });
}
