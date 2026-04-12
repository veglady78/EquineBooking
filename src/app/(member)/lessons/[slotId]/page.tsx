import { auth } from "@/lib/auth";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { getSlotById } from "@/server/queries/slots";
import { getMemberByUserId } from "@/server/queries/members";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Clock, User, Users, PawPrint, ArrowLeft, Package } from "lucide-react";
import { formatDate, formatTime, formatCurrency, heightCmToHands } from "@/lib/utils";
import { LESSON_CATEGORY_LABELS, RIDER_LEVEL_LABELS } from "@/lib/constants";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Lesson Details" };

export default async function SlotDetailPage({ params }: { params: Promise<{ slotId: string }> }) {
  const { slotId } = await params;
  const session = await auth();
  if (!session?.user) redirect("/login");

  const [slot, member] = await Promise.all([
    getSlotById(slotId),
    getMemberByUserId(session.user.id),
  ]);

  if (!slot || slot.status !== "SCHEDULED") notFound();

  const confirmedCount = slot.bookings.length;
  const spotsLeft = slot.maxRiders - confirmedCount;
  const isFull = spotsLeft <= 0;
  const packageCredits = member?.packages.reduce((sum, p) => sum + p.lessonsRemaining, 0) ?? 0;

  return (
    <div className="max-w-2xl space-y-6">
      <Link href="/lessons" className="inline-flex items-center gap-1 text-sm text-stone-500 hover:text-stone-700">
        <ArrowLeft className="h-4 w-4" />
        Back to lessons
      </Link>

      <Card>
        <CardHeader>
          <div className="flex items-start justify-between gap-4">
            <div>
              <CardTitle className="text-xl">{slot.lessonType.name}</CardTitle>
              <p className="text-stone-500 mt-1">{formatDate(slot.startDateTime)}</p>
            </div>
            <Badge>{LESSON_CATEGORY_LABELS[slot.lessonType.lessonCategory]}</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="flex items-center gap-2 text-stone-600">
              <Clock className="h-4 w-4 text-stone-400" />
              <span>
                {formatTime(slot.startDateTime)} — {formatTime(slot.endDateTime)}{" "}
                <span className="text-stone-400">({slot.lessonType.durationMinutes} min)</span>
              </span>
            </div>
            <div className="flex items-center gap-2 text-stone-600">
              <User className="h-4 w-4 text-stone-400" />
              <span>{slot.instructor.user.name}</span>
            </div>
            <div className="flex items-center gap-2 text-stone-600">
              <Users className="h-4 w-4 text-stone-400" />
              <span>
                {isFull ? (
                  <span className="text-red-600 font-medium">Fully booked</span>
                ) : (
                  `${spotsLeft} of ${slot.maxRiders} spots available`
                )}
              </span>
            </div>
          </div>

          {slot.lessonType.description && (
            <p className="text-sm text-stone-600 border-t border-stone-100 pt-4">
              {slot.lessonType.description}
            </p>
          )}

          {/* Horses assigned */}
          {slot.horseAssignments.length > 0 && (
            <div className="border-t border-stone-100 pt-4">
              <h3 className="text-sm font-medium text-stone-700 mb-2 flex items-center gap-1">
                <PawPrint className="h-4 w-4" />
                Horses for this lesson
              </h3>
              <div className="flex flex-wrap gap-2">
                {slot.horseAssignments.map(({ horse }) => (
                  <div key={horse.id} className="flex items-center gap-2 bg-stone-50 rounded-lg px-3 py-2 text-sm">
                    <span className="font-medium">{horse.name}</span>
                    {horse.heightCm && (
                      <span className="text-stone-400">{heightCmToHands(horse.heightCm)}</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Allowed levels */}
          {slot.lessonType.allowedLevels.length > 0 && (
            <div className="text-sm text-stone-500">
              Suitable for:{" "}
              {slot.lessonType.allowedLevels
                .map((l) => RIDER_LEVEL_LABELS[l])
                .join(", ")}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Booking card */}
      <Card className="border-emerald-200">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-2xl font-bold text-stone-900">{formatCurrency(slot.priceInPence)}</p>
              <p className="text-sm text-stone-500">per rider</p>
            </div>
            {packageCredits > 0 && (
              <Badge className="gap-1">
                <Package className="h-3 w-3" />
                {packageCredits} credit{packageCredits !== 1 ? "s" : ""} available
              </Badge>
            )}
          </div>

          {isFull ? (
            <Button className="w-full" variant="outline" disabled>
              This lesson is fully booked
            </Button>
          ) : (
            <Link href={`/lessons/${slot.id}/book`}>
              <Button className="w-full" size="lg">
                Book this lesson
              </Button>
            </Link>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
