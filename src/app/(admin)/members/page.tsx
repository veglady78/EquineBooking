import { getAllMembers } from "@/server/queries/members";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/utils";
import { RIDER_LEVEL_LABELS, MEMBERSHIP_TYPE_LABELS } from "@/lib/constants";
import { Users } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Members" };

export default async function AdminMembersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const params = await searchParams;
  const members = await getAllMembers(params.q);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-stone-900">Members</h1>
        <Badge variant="secondary">{members.length} total</Badge>
      </div>

      {/* Search */}
      <form method="GET" className="flex gap-2 max-w-sm">
        <input
          type="search"
          name="q"
          defaultValue={params.q}
          placeholder="Search by name or email..."
          className="flex h-10 w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
        />
        <Button type="submit" size="sm">Search</Button>
      </form>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-stone-100 text-left text-stone-500 bg-stone-50">
                  <th className="px-6 py-3 font-medium">Name</th>
                  <th className="px-4 py-3 font-medium">Email</th>
                  <th className="px-4 py-3 font-medium">Level</th>
                  <th className="px-4 py-3 font-medium">Membership</th>
                  <th className="px-4 py-3 font-medium">Member Since</th>
                  <th className="px-4 py-3 font-medium">Bookings</th>
                  <th className="px-4 py-3 font-medium"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-50">
                {members.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-stone-400">
                      <Users className="h-8 w-8 mx-auto mb-2 opacity-30" />
                      No members found
                    </td>
                  </tr>
                ) : (
                  members.map((member) => (
                    <tr key={member.id} className="hover:bg-stone-50">
                      <td className="px-6 py-4 font-medium text-stone-900">
                        {member.user.name ?? "—"}
                        {!member.user.isActive && (
                          <Badge variant="destructive" className="ml-2 text-xs">Inactive</Badge>
                        )}
                      </td>
                      <td className="px-4 py-4 text-stone-500">{member.user.email}</td>
                      <td className="px-4 py-4">
                        <Badge variant="outline">{RIDER_LEVEL_LABELS[member.user.riderLevel]}</Badge>
                      </td>
                      <td className="px-4 py-4 text-stone-500">
                        {MEMBERSHIP_TYPE_LABELS[member.membershipType]}
                      </td>
                      <td className="px-4 py-4 text-stone-500">
                        {formatDate(member.memberSince)}
                      </td>
                      <td className="px-4 py-4 text-stone-600">
                        {member._count.bookings}
                      </td>
                      <td className="px-4 py-4">
                        <Link href={`/admin/members/${member.id}`}>
                          <Button variant="ghost" size="sm">View</Button>
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
