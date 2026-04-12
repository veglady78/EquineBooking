import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { getMemberByUserId } from "@/server/queries/members";
import { getMemberUpcomingBookings } from "@/server/queries/bookings";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CalendarDays, Package, BookOpen, ArrowRight } from "lucide-react";
import { formatDateTime, formatCurrency } from "@/lib/utils";
import { BOOKING_STATUS_LABELS, LESSON_CATEGORY_LABELS } from "@/lib/constants";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Dashboard" };

export default async function MemberDashboardPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const [member, upcomingBookings] = await Promise.all([
    getMemberByUserId(session.user.id),
    session.user.id
      ? getMemberByUserId(session.user.id).then((m) =>
          m ? getMemberUpcomingBookings(m.id) : []
        )
      : Promise.resolve([]),
  ]);

  const totalCredits = member?.packages.reduce((sum, p) => sum + p.lessonsRemaining, 0) ?? 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-stone-900">
          Welcome back, {session.user.name?.split(" ")[0]}
        </h1>
        <p className="text-stone-500 mt-1">Here&apos;s what&apos;s coming up</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center">
                <CalendarDays className="h-5 w-5 text-emerald-700" />
              </div>
              <div>
                <p className="text-2xl font-bold text-stone-900">{upcomingBookings.length}</p>
                <p className="text-sm text-stone-500">Upcoming lessons</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center">
                <Package className="h-5 w-5 text-amber-700" />
              </div>
              <div>
                <p className="text-2xl font-bold text-stone-900">{totalCredits}</p>
                <p className="text-sm text-stone-500">Package credits</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <BookOpen className="h-5 w-5 text-blue-700" />
              </div>
              <div>
                <p className="text-sm font-medium text-stone-500">Riding level</p>
                <p className="text-base font-semibold text-stone-900 capitalize">
                  {session.user.riderLevel?.toLowerCase() ?? "Beginner"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Upcoming Lessons */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Upcoming Lessons</CardTitle>
          <Link href="/lessons">
            <Button size="sm">Book a lesson</Button>
          </Link>
        </CardHeader>
        <CardContent>
          {upcomingBookings.length === 0 ? (
            <div className="text-center py-8 text-stone-400">
              <CalendarDays className="h-10 w-10 mx-auto mb-3 opacity-30" />
              <p className="text-sm">No upcoming lessons</p>
              <Link href="/lessons" className="mt-3 block">
                <Button variant="outline" size="sm">Browse available lessons</Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {upcomingBookings.map((booking) => (
                <Link
                  key={booking.id}
                  href={`/bookings/${booking.id}`}
                  className="flex items-center justify-between p-4 rounded-lg border border-stone-200 hover:border-emerald-300 hover:bg-emerald-50/50 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="text-center w-12">
                      <p className="text-xs text-stone-500 uppercase font-medium">
                        {new Date(booking.slot.startDateTime).toLocaleDateString("en-GB", { month: "short" })}
                      </p>
                      <p className="text-xl font-bold text-stone-900">
                        {new Date(booking.slot.startDateTime).getDate()}
                      </p>
                    </div>
                    <div>
                      <p className="font-medium text-stone-900">{booking.slot.lessonType.name}</p>
                      <p className="text-sm text-stone-500">
                        {formatDateTime(booking.slot.startDateTime)} &middot; {booking.slot.instructor.user.name}
                      </p>
                      {booking.horseAssignment && (
                        <p className="text-xs text-stone-400">Horse: {booking.horseAssignment.horse.name}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge variant={booking.status === "CONFIRMED" ? "default" : "warning"}>
                      {BOOKING_STATUS_LABELS[booking.status]}
                    </Badge>
                    <ArrowRight className="h-4 w-4 text-stone-400" />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Package credits prompt */}
      {totalCredits === 0 && (
        <Card className="border-emerald-200 bg-emerald-50">
          <CardContent className="pt-6 flex items-center justify-between">
            <div>
              <p className="font-semibold text-emerald-900">Save with a lesson package</p>
              <p className="text-sm text-emerald-700">Buy blocks of lessons at a discounted rate.</p>
            </div>
            <Link href="/packages">
              <Button className="shrink-0">View Packages</Button>
            </Link>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
