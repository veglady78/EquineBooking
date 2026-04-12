import { prisma } from "@/lib/prisma";
import { NewSlotForm } from "@/components/admin/NewSlotForm";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "New Lesson Slot" };

export default async function NewSlotPage() {
  const [lessonTypes, instructors] = await Promise.all([
    prisma.lessonType.findMany({ where: { isActive: true }, orderBy: { name: "asc" } }),
    prisma.instructor.findMany({
      where: { isActive: true },
      include: { user: true },
      orderBy: { user: { name: "asc" } },
    }),
    prisma.horse.findMany({ where: { isActive: true, deletedAt: null }, orderBy: { name: "asc" } }),
  ]);

  return (
    <div className="max-w-lg space-y-6">
      <h1 className="text-2xl font-bold text-stone-900">New Lesson Slot</h1>
      <NewSlotForm lessonTypes={lessonTypes} instructors={instructors} />
    </div>
  );
}
