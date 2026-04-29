import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const ADMIN_ROLES = ["ADMIN", "OWNER"];
const INSTRUCTOR_ROLES = ["INSTRUCTOR", "ADMIN", "OWNER"];

export default auth((req: NextRequest & { auth: { user?: { role?: string } } | null }) => {
  const { nextUrl, auth: session } = req as typeof req & { auth: { user?: { role?: string } } | null };
  const isLoggedIn = !!session?.user;
  const userRole = session?.user?.role;

  const isAdminRoute = nextUrl.pathname.startsWith("/admin");
  const isMemberRoute =
    nextUrl.pathname.startsWith("/dashboard") ||
    nextUrl.pathname.startsWith("/lessons") ||
    nextUrl.pathname.startsWith("/bookings") ||
    nextUrl.pathname.startsWith("/packages") ||
    nextUrl.pathname.startsWith("/vouchers") ||
    nextUrl.pathname.startsWith("/profile") ||
    nextUrl.pathname.startsWith("/waiver");
  const isLorryRoute = nextUrl.pathname.startsWith("/lorry-tracker");
  const isAuthRoute =
    nextUrl.pathname.startsWith("/login") ||
    nextUrl.pathname.startsWith("/register") ||
    nextUrl.pathname.startsWith("/forgot-password") ||
    nextUrl.pathname.startsWith("/reset-password");

  // Redirect logged-in users away from auth pages
  if (isAuthRoute && isLoggedIn) {
    if (userRole && ADMIN_ROLES.includes(userRole)) {
      return NextResponse.redirect(new URL("/admin/dashboard", nextUrl));
    }
    if (
      userRole === "TRANSPORT_DRIVER" ||
      userRole === "TRANSPORT_MANAGER"
    ) {
      return NextResponse.redirect(new URL("/lorry-tracker", nextUrl));
    }
    return NextResponse.redirect(new URL("/dashboard", nextUrl));
  }

  // Protect admin routes
  if (isAdminRoute) {
    if (!isLoggedIn) {
      return NextResponse.redirect(
        new URL(`/login?callbackUrl=${nextUrl.pathname}`, nextUrl)
      );
    }
    if (!userRole || !ADMIN_ROLES.includes(userRole)) {
      return NextResponse.redirect(new URL("/dashboard", nextUrl));
    }
  }

  // Protect member routes
  if (isMemberRoute && !isLoggedIn) {
    return NextResponse.redirect(
      new URL(`/login?callbackUrl=${nextUrl.pathname}`, nextUrl)
    );
  }

  // Protect lorry tracker routes (any logged-in user can access; role gating
  // for create/admin actions happens server-side in API + page handlers)
  if (isLorryRoute && !isLoggedIn) {
    return NextResponse.redirect(
      new URL(`/login?callbackUrl=${nextUrl.pathname}`, nextUrl)
    );
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|images|.*\\.png$|.*\\.svg$).*)",
  ],
};
