import Link from "next/link";
import type { Metadata } from "next";
import { listLorryChecks } from "@/server/queries/lorryChecks";
import { listActiveLorries } from "@/server/queries/lorries";
import { formatIsoWeek } from "@/lib/isoWeek";
import { AuditFilters } from "./AuditFilters";
import { AlertTriangle, CheckCircle2, Camera } from "lucide-react";

export const metadata: Metadata = { title: "Audit Trail" };

type SearchParams = Promise<{
  q?: string;
  lorryId?: string;
  isoYear?: string;
  isoWeek?: string;
  hasDamage?: string;
}>;

const SEVERITY_LABELS: Record<string, string> = {
  NONE: "None",
  MINOR: "Minor",
  MODERATE: "Moderate",
  SEVERE: "Severe",
};

export default async function AuditPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;

  const [lorries, checks] = await Promise.all([
    listActiveLorries(),
    listLorryChecks({
      search: params.q || undefined,
      lorryId: params.lorryId || undefined,
      isoYear: params.isoYear ? Number(params.isoYear) : undefined,
      isoWeek: params.isoWeek ? Number(params.isoWeek) : undefined,
      hasDamage:
        params.hasDamage === "true"
          ? true
          : params.hasDamage === "false"
            ? false
            : undefined,
    }),
  ]);

  // Group checks by ISO week (year + week) for the audit display
  const groups = new Map<string, typeof checks>();
  for (const check of checks) {
    const key = `${check.isoYear}-${String(check.isoWeek).padStart(2, "0")}`;
    const arr = groups.get(key) ?? [];
    arr.push(check);
    groups.set(key, arr);
  }
  const sortedKeys = Array.from(groups.keys()).sort().reverse();

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-stone-900">Audit trail</h1>
        <p className="text-sm text-stone-600">
          Weekly lorry damage records, grouped by ISO week.
        </p>
      </div>

      <AuditFilters lorries={lorries} initial={params} />

      {sortedKeys.length === 0 ? (
        <div className="rounded-lg bg-white border border-stone-200 p-6 text-center text-sm text-stone-500">
          No checks found for these filters.
        </div>
      ) : (
        <div className="space-y-6">
          {sortedKeys.map((key) => {
            const group = groups.get(key)!;
            const damaged = group.filter((c) => c.hasDamage).length;
            const [year, weekRaw] = key.split("-");
            const week = Number(weekRaw.replace("W", ""));
            return (
              <section key={key}>
                <header className="flex items-baseline justify-between border-b border-stone-200 pb-2 mb-3">
                  <h2 className="font-semibold text-stone-900">
                    Week {formatIsoWeek(Number(year), week)}
                  </h2>
                  <span className="text-xs text-stone-500">
                    {group.length} check{group.length === 1 ? "" : "s"} ·{" "}
                    {damaged} with damage
                  </span>
                </header>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {group.map((c) => (
                    <li key={c.id}>
                      <Link
                        href={`/lorry-tracker/audit/${c.id}`}
                        className="block rounded-lg bg-white border border-stone-200 p-4 shadow-sm hover:border-emerald-700 hover:shadow transition"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="font-bold text-stone-900">
                              {c.lorry.registration}
                            </div>
                            <div className="text-xs text-stone-500 truncate">
                              {c.recordedBy.name ?? c.recordedBy.email} ·{" "}
                              {new Date(c.recordedAt).toLocaleString()}
                            </div>
                          </div>
                          {c.hasDamage ? (
                            <span className="shrink-0 inline-flex items-center gap-1 text-xs font-medium text-red-700 bg-red-50 px-2 py-1 rounded">
                              <AlertTriangle className="h-3.5 w-3.5" />
                              {SEVERITY_LABELS[c.severity] ?? c.severity}
                            </span>
                          ) : (
                            <span className="shrink-0 inline-flex items-center gap-1 text-xs font-medium text-emerald-700 bg-emerald-50 px-2 py-1 rounded">
                              <CheckCircle2 className="h-3.5 w-3.5" /> No damage
                            </span>
                          )}
                        </div>
                        {c.damageNotes && (
                          <p className="mt-2 text-sm text-stone-700 line-clamp-2">
                            {c.damageNotes}
                          </p>
                        )}
                        <div className="mt-2 text-xs text-stone-500 inline-flex items-center gap-1">
                          <Camera className="h-3.5 w-3.5" />
                          {c.photos.length} photo
                          {c.photos.length === 1 ? "" : "s"}
                          {c.location ? ` · ${c.location}` : ""}
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
