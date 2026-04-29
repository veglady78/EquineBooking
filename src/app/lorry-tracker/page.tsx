import Link from "next/link";
import type { Metadata } from "next";
import { listActiveLorries } from "@/server/queries/lorries";
import { listLorryChecks } from "@/server/queries/lorryChecks";
import { auth } from "@/lib/auth";
import { getIsoWeek, formatIsoWeek } from "@/lib/isoWeek";
import { Camera, AlertTriangle, CheckCircle2, Plus } from "lucide-react";

export const metadata: Metadata = { title: "Lorry Tracker" };

const MANAGER_ROLES = ["TRANSPORT_MANAGER", "ADMIN", "OWNER"];

export default async function LorryTrackerHomePage() {
  const session = await auth();
  const canManage = !!session?.user && MANAGER_ROLES.includes(session.user.role);
  const lorries = await listActiveLorries();

  const week = getIsoWeek(new Date());
  const checksThisWeek = await listLorryChecks({
    isoYear: week.isoYear,
    isoWeek: week.isoWeek,
  });
  const checkedLorryIds = new Set(checksThisWeek.map((c) => c.lorryId));

  return (
    <div className="space-y-6">
      <section className="rounded-lg bg-white border border-stone-200 p-5 shadow-sm">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-xl font-bold text-stone-900">
              Weekly check &mdash; {formatIsoWeek(week.isoYear, week.isoWeek)}
            </h1>
            <p className="text-sm text-stone-600 mt-1">
              {checkedLorryIds.size} of {lorries.length} lorries checked this week.
            </p>
          </div>
          <Link
            href="/lorry-tracker/audit"
            className="text-sm font-medium text-emerald-700 hover:underline"
          >
            View audit trail &rarr;
          </Link>
        </div>
      </section>

      {lorries.length === 0 ? (
        <div className="rounded-lg bg-amber-50 border border-amber-200 p-5 text-amber-900">
          <p className="font-medium">No lorries yet.</p>
          <p className="text-sm mt-1">
            {canManage
              ? "Add your first lorry to start recording weekly damage checks."
              : "Ask a transport manager to add lorries to the fleet."}
          </p>
          {canManage && (
            <Link
              href="/lorry-tracker/lorries/new"
              className="mt-3 inline-flex items-center gap-1 text-sm font-medium bg-emerald-700 text-white px-3 py-2 rounded hover:bg-emerald-800"
            >
              <Plus className="h-4 w-4" /> Add lorry
            </Link>
          )}
        </div>
      ) : (
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {lorries.map((lorry) => {
            const checked = checkedLorryIds.has(lorry.id);
            return (
              <li key={lorry.id}>
                <Link
                  href={`/lorry-tracker/check/${lorry.id}`}
                  className="block rounded-lg bg-white border border-stone-200 p-4 shadow-sm hover:border-emerald-700 hover:shadow transition"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="font-bold text-stone-900 text-lg">
                        {lorry.registration}
                      </div>
                      <div className="text-sm text-stone-500 truncate">
                        {[lorry.fleetNumber, lorry.make, lorry.model]
                          .filter(Boolean)
                          .join(" · ") || "—"}
                      </div>
                    </div>
                    {checked ? (
                      <span className="shrink-0 inline-flex items-center gap-1 text-xs font-medium text-emerald-700 bg-emerald-50 px-2 py-1 rounded">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Checked
                      </span>
                    ) : (
                      <span className="shrink-0 inline-flex items-center gap-1 text-xs font-medium text-amber-700 bg-amber-50 px-2 py-1 rounded">
                        <AlertTriangle className="h-3.5 w-3.5" /> Due
                      </span>
                    )}
                  </div>
                  <div className="mt-3 flex items-center gap-2 text-emerald-700 text-sm font-medium">
                    <Camera className="h-4 w-4" />
                    {checked ? "Submit another check" : "Start weekly check"}
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}

      {canManage && lorries.length > 0 && (
        <div>
          <Link
            href="/lorry-tracker/lorries/new"
            className="inline-flex items-center gap-1 text-sm font-medium text-emerald-700 hover:underline"
          >
            <Plus className="h-4 w-4" /> Add another lorry
          </Link>
        </div>
      )}
    </div>
  );
}
