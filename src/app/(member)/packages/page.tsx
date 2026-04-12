import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { getMemberByUserId } from "@/server/queries/members";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Package, CheckCircle } from "lucide-react";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Lesson Packages" };

export default async function PackagesPage() {
  const session = await auth();
  const member = session?.user ? await getMemberByUserId(session.user.id) : null;

  const packages = await prisma.lessonPackage.findMany({
    where: { isActive: true },
    include: { lessonType: true },
    orderBy: { priceInPence: "asc" },
  });

  const myPackages = member?.packages ?? [];

  return (
    <div className="space-y-8">
      {/* My active packages */}
      {myPackages.length > 0 && (
        <section>
          <h2 className="text-lg font-semibold text-stone-900 mb-4">My Active Packages</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {myPackages.map((mp) => (
              <Card key={mp.id} className="border-emerald-200 bg-emerald-50">
                <CardContent className="pt-5">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <p className="font-semibold text-stone-900">{mp.package.name}</p>
                      <p className="text-sm text-stone-600">
                        Expires {formatDate(mp.expiresAt)}
                      </p>
                    </div>
                    <Badge>{mp.lessonsRemaining} left</Badge>
                  </div>
                  <div className="w-full bg-emerald-200 rounded-full h-2 mt-3">
                    <div
                      className="bg-emerald-600 h-2 rounded-full"
                      style={{
                        width: `${(mp.lessonsRemaining / mp.lessonsTotal) * 100}%`,
                      }}
                    />
                  </div>
                  <p className="text-xs text-stone-500 mt-1">
                    {mp.lessonsRemaining} of {mp.lessonsTotal} lessons remaining
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* Available packages */}
      <section>
        <h1 className="text-2xl font-bold text-stone-900 mb-1">Lesson Packages</h1>
        <p className="text-stone-500 mb-6">
          Save money by buying lessons in bulk. Use your credits anytime within the validity period.
        </p>

        {packages.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center text-stone-400">
              <Package className="h-10 w-10 mx-auto mb-3 opacity-30" />
              <p>No packages available at the moment. Check back soon.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {packages.map((pkg) => {
              const perLesson = Math.round(pkg.priceInPence / pkg.lessonCount);
              return (
                <Card key={pkg.id} className="relative hover:shadow-md transition-shadow flex flex-col">
                  <CardHeader>
                    <CardTitle>{pkg.name}</CardTitle>
                    {pkg.description && <CardDescription>{pkg.description}</CardDescription>}
                  </CardHeader>
                  <CardContent className="flex-1 flex flex-col justify-between">
                    <div className="space-y-2 text-sm text-stone-600 mb-6">
                      <div className="flex items-center gap-2">
                        <CheckCircle className="h-4 w-4 text-emerald-600" />
                        {pkg.lessonCount} lessons included
                      </div>
                      <div className="flex items-center gap-2">
                        <CheckCircle className="h-4 w-4 text-emerald-600" />
                        Valid for {pkg.validityDays} days
                      </div>
                      {pkg.lessonType && (
                        <div className="flex items-center gap-2">
                          <CheckCircle className="h-4 w-4 text-emerald-600" />
                          {pkg.lessonType.name} lessons only
                        </div>
                      )}
                      {!pkg.lessonType && (
                        <div className="flex items-center gap-2">
                          <CheckCircle className="h-4 w-4 text-emerald-600" />
                          Valid for any lesson type
                        </div>
                      )}
                    </div>

                    <div>
                      <p className="text-3xl font-bold text-stone-900">
                        {formatCurrency(pkg.priceInPence)}
                      </p>
                      <p className="text-sm text-stone-500 mb-4">
                        {formatCurrency(perLesson)} per lesson
                      </p>
                      {session ? (
                        <Button className="w-full">Buy Package</Button>
                      ) : (
                        <Link href="/register">
                          <Button className="w-full">Register to Buy</Button>
                        </Link>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
