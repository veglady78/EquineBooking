"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X, PawPrint, LogOut, User, LayoutDashboard } from "lucide-react";
import { signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { APP_NAME } from "@/lib/constants";
import type { Role } from "@prisma/client";

interface NavbarProps {
  user?: {
    name?: string | null;
    email?: string;
    role?: Role;
  } | null;
}

export function Navbar({ user }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  const isAdmin = user?.role === "ADMIN" || user?.role === "OWNER";

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/instructors", label: "Instructors" },
    { href: "/horses", label: "Our Horses" },
  ];

  return (
    <nav className="bg-white border-b border-stone-200 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 font-bold text-emerald-800">
            <PawPrint className="h-7 w-7" />
            <span className="hidden sm:block">{APP_NAME}</span>
            <span className="sm:hidden">SMS</span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-6">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm font-medium transition-colors hover:text-emerald-700 ${
                  pathname === link.href ? "text-emerald-700" : "text-stone-600"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Desktop Auth */}
          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <>
                {isAdmin ? (
                  <Link href="/admin/dashboard">
                    <Button variant="ghost" size="sm" className="gap-1">
                      <LayoutDashboard className="h-4 w-4" />
                      Admin
                    </Button>
                  </Link>
                ) : (
                  <Link href="/dashboard">
                    <Button variant="ghost" size="sm" className="gap-1">
                      <User className="h-4 w-4" />
                      My Account
                    </Button>
                  </Link>
                )}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => signOut({ callbackUrl: "/" })}
                  className="gap-1"
                >
                  <LogOut className="h-4 w-4" />
                  Sign out
                </Button>
              </>
            ) : (
              <>
                <Link href="/login">
                  <Button variant="ghost" size="sm">Sign in</Button>
                </Link>
                <Link href="/register">
                  <Button size="sm">Book a lesson</Button>
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            className="md:hidden p-2 rounded-md text-stone-600 hover:bg-stone-100"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-stone-200 bg-white px-4 py-3 space-y-2">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="block py-2 text-sm font-medium text-stone-700 hover:text-emerald-700"
              onClick={() => setMobileOpen(false)}
            >
              {link.label}
            </Link>
          ))}
          <div className="pt-2 border-t border-stone-100 space-y-2">
            {user ? (
              <>
                <Link
                  href={isAdmin ? "/admin/dashboard" : "/dashboard"}
                  className="block py-2 text-sm font-medium text-stone-700"
                  onClick={() => setMobileOpen(false)}
                >
                  {isAdmin ? "Admin Panel" : "My Account"}
                </Link>
                <button
                  className="block py-2 text-sm font-medium text-red-600"
                  onClick={() => signOut({ callbackUrl: "/" })}
                >
                  Sign out
                </button>
              </>
            ) : (
              <>
                <Link href="/login" className="block py-2 text-sm font-medium text-stone-700">Sign in</Link>
                <Link href="/register" className="block py-2 text-sm font-medium text-emerald-700">Register</Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
