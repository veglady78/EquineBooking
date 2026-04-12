import { prisma } from "@/lib/prisma";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Package } from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Packages" };

export default async function AdminPackagesPage() {
  const packages = await prisma.lessonPackage.findMany({
    include: {
      lessonType: true,
      _count: { select: { memberPackages: true } },
    },
    orderBy: { priceInPence: "asc" },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-stone-900">Lesson Packages</h1>
        <Button className="gap-1">
          <Package className="h-4 w-4" />
          New Package
        </Button>
      </div>

      {packages.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-stone-400">
            <Package className="h-10 w-10 mx-auto mb-3 opacity-20" />
            <p>No packages created yet</p>
          </CardContent>
        </Card>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm border border-stone-200 rounded-xl overflow-hidden">
            <thead>
              <tr className="border-b border-stone-100 text-left text-stone-500 bg-stone-50">
                <th className="px-6 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Lessons</th>
                <th className="px-4 py-3 font-medium">Price</th>
                <th className="px-4 py-3 font-medium">Per Lesson</th>
                <th className="px-4 py-3 font-medium">Valid (days)</th>
                <th className="px-4 py-3 font-medium">Lesson Type</th>
                <th className="px-4 py-3 font-medium">Sold</th>
                <th className="px-4 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-stone-50">
              {packages.map((pkg) => (
                <tr key={pkg.id} className="hover:bg-stone-50">
                  <td className="px-6 py-4 font-medium text-stone-900">{pkg.name}</td>
                  <td className="px-4 py-4 text-stone-600">{pkg.lessonCount}</td>
                  <td className="px-4 py-4 font-semibold">{formatCurrency(pkg.priceInPence)}</td>
                  <td className="px-4 py-4 text-stone-500">
                    {formatCurrency(Math.round(pkg.priceInPence / pkg.lessonCount))}
                  </td>
                  <td className="px-4 py-4 text-stone-500">{pkg.validityDays}</td>
                  <td className="px-4 py-4 text-stone-500">
                    {pkg.lessonType?.name ?? <span className="text-stone-300">Any</span>}
                  </td>
                  <td className="px-4 py-4 text-stone-600">{pkg._count.memberPackages}</td>
                  <td className="px-4 py-4">
                    <Badge variant={pkg.isActive ? "default" : "secondary"}>
                      {pkg.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
