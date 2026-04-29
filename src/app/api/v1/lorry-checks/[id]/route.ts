import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";
import { getLorryCheckById } from "@/server/queries/lorryChecks";
import type { ApiResponse } from "@/types";

const TRANSPORT_ROLES = [
  "TRANSPORT_DRIVER",
  "TRANSPORT_MANAGER",
  "ADMIN",
  "OWNER",
];

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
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
      { success: false, error: { code: "FORBIDDEN", message: "Not allowed." } },
      { status: 403 }
    );
  }

  const { id } = await context.params;
  const check = await getLorryCheckById(id);
  if (!check) {
    return NextResponse.json<ApiResponse>(
      {
        success: false,
        error: { code: "NOT_FOUND", message: "Check not found." },
      },
      { status: 404 }
    );
  }
  return NextResponse.json<ApiResponse<typeof check>>({
    success: true,
    data: check,
  });
}
