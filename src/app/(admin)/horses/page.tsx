import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PawPrint, Plus } from "lucide-react";
import { heightCmToHands } from "@/lib/utils";
import { RIDER_LEVEL_LABELS } from "@/lib/constants";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Horses & Ponies" };

export default async function AdminHorsesPage() {
  const horses = await prisma.horse.findMany({
    where: { deletedAt: null },
    orderBy: { name: "asc" },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-stone-900">Horses & Ponies</h1>
        <Link href="/admin/horses/new">
          <Button className="gap-1">
            <Plus className="h-4 w-4" />
            Add Horse
          </Button>
        </Link>
      </div>

      {horses.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center text-stone-400">
            <PawPrint className="h-12 w-12 mx-auto mb-3 opacity-20" />
            <p className="font-medium">No horses added yet</p>
            <Link href="/admin/horses/new" className="mt-3 block">
              <Button variant="outline" size="sm">Add your first horse</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {horses.map((horse) => (
            <Link key={horse.id} href={`/admin/horses/${horse.id}`}>
              <Card className="hover:shadow-md transition-shadow cursor-pointer h-full">
                <CardContent className="pt-5">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-semibold text-stone-900 text-lg">{horse.name}</h3>
                      {horse.breed && (
                        <p className="text-sm text-stone-500">{horse.breed}</p>
                      )}
                    </div>
                    <Badge variant={horse.isActive ? "default" : "secondary"}>
                      {horse.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </div>

                  <div className="text-sm text-stone-600 space-y-1">
                    {horse.heightCm && (
                      <p>Height: {heightCmToHands(horse.heightCm)} ({horse.heightCm}cm)</p>
                    )}
                    {horse.colour && <p>Colour: {horse.colour}</p>}
                    {horse.maxRiderWeightKg && (
                      <p>Max rider weight: {horse.maxRiderWeightKg}kg</p>
                    )}
                  </div>

                  {horse.suitableFor.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1">
                      {horse.suitableFor.map((level) => (
                        <Badge key={level} variant="outline" className="text-xs">
                          {RIDER_LEVEL_LABELS[level]}
                        </Badge>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
