import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatDateTime } from "@/lib/utils";
import { FileText } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Waivers" };

export default async function AdminWaiversPage() {
  const waivers = await prisma.waiver.findMany({
    include: {
      user: true,
      template: true,
    },
    orderBy: { signedAt: "desc" },
    take: 100,
  });

  const template = await prisma.waiverTemplate.findFirst({
    where: { isActive: true },
    orderBy: { version: "desc" },
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-stone-900">Waivers & Consent</h1>

      {/* Active template */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Active Waiver Template</CardTitle>
        </CardHeader>
        <CardContent>
          {template ? (
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-stone-900">{template.title}</p>
                <p className="text-sm text-stone-500">Version {template.version} — Active</p>
              </div>
              <Badge>v{template.version}</Badge>
            </div>
          ) : (
            <p className="text-stone-400 text-sm">No waiver template configured yet.</p>
          )}
        </CardContent>
      </Card>

      {/* Signed waivers list */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Signed Waivers ({waivers.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {waivers.length === 0 ? (
            <div className="py-12 text-center text-stone-400">
              <FileText className="h-10 w-10 mx-auto mb-3 opacity-20" />
              <p>No waivers signed yet</p>
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-stone-100 text-left text-stone-500 bg-stone-50">
                  <th className="px-6 py-3 font-medium">Member</th>
                  <th className="px-4 py-3 font-medium">Template Version</th>
                  <th className="px-4 py-3 font-medium">Signed At</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-50">
                {waivers.map((waiver) => (
                  <tr key={waiver.id} className="hover:bg-stone-50">
                    <td className="px-6 py-4 font-medium text-stone-900">
                      {waiver.user.name}
                      <div className="text-xs text-stone-400">{waiver.user.email}</div>
                    </td>
                    <td className="px-4 py-4">
                      <Badge variant="outline">v{waiver.template.version}</Badge>
                    </td>
                    <td className="px-4 py-4 text-stone-500">
                      {formatDateTime(waiver.signedAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
