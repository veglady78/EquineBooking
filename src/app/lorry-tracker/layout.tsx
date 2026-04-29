import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Truck, Camera, ClipboardList, LogOut } from "lucide-react";
import { signOut } from "@/lib/auth";
import type { Metadata, Viewport } from "next";

const TRANSPORT_ROLES = [
  "TRANSPORT_DRIVER",
  "TRANSPORT_MANAGER",
  "ADMIN",
  "OWNER",
];

export const metadata: Metadata = {
  title: { default: "Lorry Tracker", template: "%s | Lorry Tracker" },
  manifest: "/lorry-tracker.webmanifest",
  appleWebApp: {
    capable: true,
    title: "Lorry Tracker",
    statusBarStyle: "black-translucent",
  },
  icons: {
    icon: "/lorry-tracker-icon.svg",
    apple: "/lorry-tracker-icon.svg",
  },
};

export const viewport: Viewport = {
  themeColor: "#065f46",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default async function LorryTrackerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user) redirect("/login?callbackUrl=/lorry-tracker");
  if (!TRANSPORT_ROLES.includes(session.user.role)) {
    redirect("/dashboard");
  }

  return (
    <div className="flex flex-col min-h-screen">
      <header className="sticky top-0 z-20 bg-emerald-800 text-white shadow">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link href="/lorry-tracker" className="flex items-center gap-2 font-semibold">
            <Truck className="h-5 w-5" /> Lorry Tracker
          </Link>
          <nav className="flex items-center gap-1 text-sm">
            <Link
              href="/lorry-tracker"
              className="px-3 py-2 rounded hover:bg-emerald-700 inline-flex items-center gap-1"
            >
              <Camera className="h-4 w-4" /> Capture
            </Link>
            <Link
              href="/lorry-tracker/audit"
              className="px-3 py-2 rounded hover:bg-emerald-700 inline-flex items-center gap-1"
            >
              <ClipboardList className="h-4 w-4" /> Audit
            </Link>
            <form
              action={async () => {
                "use server";
                await signOut({ redirectTo: "/login" });
              }}
            >
              <button
                type="submit"
                className="px-3 py-2 rounded hover:bg-emerald-700 inline-flex items-center gap-1"
                aria-label="Sign out"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </form>
          </nav>
        </div>
        <div className="max-w-5xl mx-auto px-4 pb-2 text-xs text-emerald-100">
          Signed in as {session.user.email} · {session.user.role.replace("_", " ")}
        </div>
      </header>
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-6">{children}</main>
    </div>
  );
}
