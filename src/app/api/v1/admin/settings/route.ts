import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import type { ApiResponse } from "@/types";

export async function PUT(request: Request) {
  const session = await auth();
  if (!session?.user || !["ADMIN", "OWNER"].includes(session.user.role)) {
    return NextResponse.json<ApiResponse>({
      success: false,
      error: { code: "UNAUTHORIZED", message: "Admin access required." },
    }, { status: 403 });
  }

  const body = await request.json();

  // Upsert each setting key
  const updates = await Promise.all(
    Object.entries(body).map(([key, value]) =>
      prisma.setting.upsert({
        where: { key },
        update: { value: String(value) },
        create: { key, value: String(value) },
      })
    )
  );

  return NextResponse.json<ApiResponse<{ updated: number }>>({
    success: true,
    data: { updated: updates.length },
  });
}
