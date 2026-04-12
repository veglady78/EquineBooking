import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";
import { getRevenueSummary, getMonthlyRevenue } from "@/server/queries/revenue";
import type { ApiResponse } from "@/types";

export async function GET() {
  const session = await auth();
  if (!session?.user || !["ADMIN", "OWNER"].includes(session.user.role)) {
    return NextResponse.json<ApiResponse>({
      success: false,
      error: { code: "UNAUTHORIZED", message: "Admin access required." },
    }, { status: 403 });
  }

  const [summary, monthly] = await Promise.all([
    getRevenueSummary(),
    getMonthlyRevenue(12),
  ]);

  return NextResponse.json<ApiResponse<typeof summary & { monthly: typeof monthly }>>({
    success: true,
    data: { ...summary, monthly },
  });
}
