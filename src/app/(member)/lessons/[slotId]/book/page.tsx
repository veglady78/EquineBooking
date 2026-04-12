import { auth } from "@/lib/auth";
import { redirect, notFound } from "next/navigation";
import { getSlotById } from "@/server/queries/slots";
import { getMemberByUserId } from "@/server/queries/members";
import { BookingFlow } from "@/components/lessons/BookingFlow";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Book Lesson" };

export default async function BookLessonPage({ params }: { params: Promise<{ slotId: string }> }) {
  const { slotId } = await params;
  const session = await auth();
  if (!session?.user) redirect("/login");

  const [slot, member] = await Promise.all([
    getSlotById(slotId),
    getMemberByUserId(session.user.id),
  ]);

  if (!slot || slot.status !== "SCHEDULED") notFound();
  if (!member) redirect("/dashboard");

  const confirmedCount = slot.bookings.length;
  const spotsLeft = slot.maxRiders - confirmedCount;
  if (spotsLeft <= 0) redirect(`/lessons/${slotId}`);

  return (
    <div className="max-w-lg">
      <h1 className="text-2xl font-bold text-stone-900 mb-6">Complete your booking</h1>
      <BookingFlow
        slot={slot as Parameters<typeof BookingFlow>[0]["slot"]}
        member={member as Parameters<typeof BookingFlow>[0]["member"]}
        userEmail={session.user.email}
      />
    </div>
  );
}
