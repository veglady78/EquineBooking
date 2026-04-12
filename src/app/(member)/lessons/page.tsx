import { auth } from "@/lib/auth";
import Link from "next/link";
import { getAvailableSlots } from "@/server/queries/slots";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CalendarDays, Clock, Users, User } from "lucide-react";
import { formatDate, formatTime, formatCurrency } from "@/lib/utils";
import { LESSON_CATEGORY_LABELS } from "@/lib/constants";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Browse Lessons" };

export default async function LessonsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; instructor?: string }>;
}) {
  const params = await searchParams;
  const session = await auth();

  const slots = await getAvailableSlots({
    category: params.category,
    instructorId: params.instructor,
  });

  // Group slots by date
  const grouped = slots.reduce<Record<string, typeof slots>>((acc, slot) => {
    const date = new Date(slot.startDateTime).toDateString();
    if (!acc[date]) acc[date] = [];
    acc[date].push(slot);
    return acc;
  }, {});

  const categories = Object.keys(LESSON_CATEGORY_LABELS);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-stone-900">Browse Lessons</h1>
          <p className="text-stone-500 mt-1">Book your next riding lesson</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        <Link href="/lessons">
          <Badge
            variant={!params.category ? "default" : "secondary"}
            className="cursor-pointer px-3 py-1"
          >
            All
          </Badge>
        </Link>
        {categories.map((cat) => (
          <Link key={cat} href={`/lessons?category=${cat}`}>
            <Badge
              variant={params.category === cat ? "default" : "secondary"}
              className="cursor-pointer px-3 py-1"
            >
              {LESSON_CATEGORY_LABELS[cat]}
            </Badge>
          </Link>
        ))}
      </div>

      {/* Slots grouped by date */}
      {Object.keys(grouped).length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center">
            <CalendarDays className="h-12 w-12 mx-auto text-stone-300 mb-4" />
            <p className="text-stone-500 font-medium">No lessons available</p>
            <p className="text-sm text-stone-400 mt-1">Check back soon or contact us to arrange a lesson.</p>
          </CardContent>
        </Card>
      ) : (
        Object.entries(grouped).map(([date, dateSlots]) => (
          <div key={date}>
            <h2 className="text-sm font-semibold text-stone-500 uppercase tracking-wide mb-3">
              {formatDate(new Date(date))}
            </h2>
            <div className="space-y-3">
              {dateSlots.map((slot) => {
                const booked = slot._count.bookings;
                const spotsLeft = slot.maxRiders - booked;
                const isFull = spotsLeft <= 0;

                return (
                  <Card key={slot.id} className={isFull ? "opacity-60" : "hover:shadow-md transition-shadow"}>
                    <CardContent className="p-5">
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-semibold text-stone-900">{slot.lessonType.name}</h3>
                            <Badge variant="secondary">
                              {LESSON_CATEGORY_LABELS[slot.lessonType.lessonCategory]}
                            </Badge>
                            {isFull && <Badge variant="destructive">Full</Badge>}
                          </div>
                          <div className="flex flex-wrap items-center gap-4 text-sm text-stone-500">
                            <span className="flex items-center gap-1">
                              <Clock className="h-3.5 w-3.5" />
                              {formatTime(slot.startDateTime)} — {formatTime(slot.endDateTime)}
                              &nbsp;({slot.lessonType.durationMinutes} min)
                            </span>
                            <span className="flex items-center gap-1">
                              <User className="h-3.5 w-3.5" />
                              {slot.instructor.user.name}
                            </span>
                            <span className="flex items-center gap-1">
                              <Users className="h-3.5 w-3.5" />
                              {isFull ? "Full" : `${spotsLeft} spot${spotsLeft !== 1 ? "s" : ""} left`}
                            </span>
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-lg font-bold text-stone-900 mb-2">
                            {formatCurrency(slot.priceInPence)}
                          </p>
                          {isFull ? (
                            <Button variant="outline" size="sm" disabled>Join Waitlist</Button>
                          ) : (
                            <Link href={`/lessons/${slot.id}`}>
                              <Button size="sm">Book</Button>
                            </Link>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
