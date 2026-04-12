import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Plus, UserCircle } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Instructors" };

export default async function AdminInstructorsPage() {
  const instructors = await prisma.instructor.findMany({
    include: {
      user: true,
      _count: { select: { lessonSlots: true } },
    },
    orderBy: { user: { name: "asc" } },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-stone-900">Instructors</h1>
        <Link href="/admin/instructors/new">
          <Button className="gap-1">
            <Plus className="h-4 w-4" />
            Add Instructor
          </Button>
        </Link>
      </div>

      {instructors.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center text-stone-400">
            <UserCircle className="h-12 w-12 mx-auto mb-3 opacity-20" />
            <p className="font-medium">No instructors yet</p>
            <Link href="/admin/instructors/new" className="mt-3 block">
              <Button variant="outline" size="sm">Add first instructor</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {instructors.map((instructor) => (
            <Link key={instructor.id} href={`/admin/instructors/${instructor.id}`}>
              <Card className="hover:shadow-md transition-shadow cursor-pointer">
                <CardContent className="pt-5">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h3 className="font-semibold text-stone-900">{instructor.user.name}</h3>
                      <p className="text-sm text-stone-500">{instructor.user.email}</p>
                    </div>
                    <Badge variant={instructor.isActive ? "default" : "secondary"}>
                      {instructor.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                  {instructor.specialisms.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {instructor.specialisms.slice(0, 3).map((s) => (
                        <Badge key={s} variant="outline" className="text-xs capitalize">{s}</Badge>
                      ))}
                    </div>
                  )}
                  <p className="text-xs text-stone-400 mt-2">{instructor._count.lessonSlots} slots taught</p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
