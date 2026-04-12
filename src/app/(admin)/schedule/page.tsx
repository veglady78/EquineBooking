import { getAllSlots } from "@/server/queries/slots";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Plus, CalendarDays, Users } from "lucide-react";
import { formatDateTime, formatCurrency } from "@/lib/utils";
import { LESSON_CATEGORY_LABELS } from "@/lib/constants";
import { addDays, startOfDay } from "date-fns";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Schedule" };

export default async function AdminSchedulePage() {
  const slots = await getAllSlots({
    fromDate: startOfDay(new Date()),
    toDate: addDays(new Date(), 28),
  });

  // Group by date
  const grouped = slots.reduce<Record<string, typeof slots>>((acc, slot) => {
    const date = new Date(slot.startDateTime).toDateString();
    if (!acc[date]) acc[date] = [];
    acc[date].push(slot);
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-stone-900">Schedule</h1>
          <p className="text-stone-500 text-sm mt-1">Next 28 days</p>
        </div>
        <Link href="/admin/schedule/new">
          <Button className="gap-1">
            <Plus className="h-4 w-4" />
            Add Slot
          </Button>
        </Link>
      </div>

      {Object.keys(grouped).length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center text-stone-400">
            <CalendarDays className="h-12 w-12 mx-auto mb-3 opacity-20" />
            <p className="font-medium">No lessons scheduled for the next 28 days</p>
            <Link href="/admin/schedule/new" className="mt-3 block">
              <Button variant="outline" size="sm">Schedule a lesson</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        Object.entries(grouped).map(([date, dateSlots]) => (
          <div key={date}>
            <h2 className="text-sm font-semibold text-stone-500 uppercase tracking-wide mb-3">
              {new Date(date).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}
            </h2>
            <div className="space-y-2">
              {dateSlots.map((slot) => {
                const booked = slot._count.bookings;
                const occupancy = Math.round((booked / slot.maxRiders) * 100);
                return (
                  <Card key={slot.id} className="hover:shadow-sm transition-shadow">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-medium text-stone-900">{slot.lessonType.name}</span>
                            <Badge variant="outline" className="text-xs">
                              {LESSON_CATEGORY_LABELS[slot.lessonType.lessonCategory]}
                            </Badge>
                            <Badge
                              variant={slot.status === "SCHEDULED" ? "default" : "secondary"}
                              className="text-xs"
                            >
                              {slot.status}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-4 text-sm text-stone-500">
                            <span>
                              {new Date(slot.startDateTime).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}
                              {" "}— {new Date(slot.endDateTime).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}
                            </span>
                            <span>{slot.instructor.user.name}</span>
                            <span className="flex items-center gap-1">
                              <Users className="h-3.5 w-3.5" />
                              {booked}/{slot.maxRiders}
                              {occupancy === 100 && <Badge variant="destructive" className="text-xs ml-1">Full</Badge>}
                            </span>
                            <span className="font-medium text-stone-700">{formatCurrency(slot.priceInPence)}</span>
                          </div>
                        </div>
                        <Link href={`/admin/schedule/${slot.id}`}>
                          <Button variant="ghost" size="sm">Manage</Button>
                        </Link>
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
