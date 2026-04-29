import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getLorryCheckById } from "@/server/queries/lorryChecks";
import { formatIsoWeek } from "@/lib/isoWeek";
import { ArrowLeft, AlertTriangle, CheckCircle2, User, MapPin, Gauge } from "lucide-react";

export const metadata: Metadata = { title: "Check Details" };

const SEVERITY_LABELS: Record<string, string> = {
  NONE: "None",
  MINOR: "Minor",
  MODERATE: "Moderate",
  SEVERE: "Severe",
};

export default async function CheckDetailPage({
  params,
}: {
  params: Promise<{ checkId: string }>;
}) {
  const { checkId } = await params;
  const check = await getLorryCheckById(checkId);
  if (!check) notFound();

  return (
    <div className="space-y-4">
      <Link
        href="/lorry-tracker/audit"
        className="inline-flex items-center gap-1 text-sm text-stone-600 hover:text-emerald-700"
      >
        <ArrowLeft className="h-4 w-4" /> Back to audit trail
      </Link>

      <div className="rounded-lg bg-white border border-stone-200 p-5 shadow-sm">
        <div className="flex items-baseline justify-between gap-3 flex-wrap">
          <div>
            <h1 className="text-xl font-bold text-stone-900">
              {check.lorry.registration}
            </h1>
            <div className="text-sm text-stone-500">
              {[check.lorry.fleetNumber, check.lorry.make, check.lorry.model]
                .filter(Boolean)
                .join(" · ") || "—"}
            </div>
          </div>
          {check.hasDamage ? (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-red-700 bg-red-50 px-2 py-1 rounded">
              <AlertTriangle className="h-3.5 w-3.5" />
              {SEVERITY_LABELS[check.severity]} damage
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 bg-emerald-50 px-2 py-1 rounded">
              <CheckCircle2 className="h-3.5 w-3.5" /> No damage reported
            </span>
          )}
        </div>

        <dl className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
          <div className="flex items-center gap-2">
            <span className="text-stone-400">Week</span>
            <span className="font-medium">
              {formatIsoWeek(check.isoYear, check.isoWeek)}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-stone-400">Recorded</span>
            <span className="font-medium">
              {new Date(check.recordedAt).toLocaleString()}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <User className="h-4 w-4 text-stone-400" />
            <span>
              {check.recordedBy.name ?? check.recordedBy.email}{" "}
              <span className="text-stone-500">({check.recordedBy.email})</span>
            </span>
          </div>
          {check.location && (
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-stone-400" />
              <span>{check.location}</span>
            </div>
          )}
          {check.odometerKm !== null && check.odometerKm !== undefined && (
            <div className="flex items-center gap-2">
              <Gauge className="h-4 w-4 text-stone-400" />
              <span>{check.odometerKm.toLocaleString()} km</span>
            </div>
          )}
        </dl>

        {check.damageNotes && (
          <div className="mt-4">
            <h3 className="font-semibold text-sm text-stone-900 mb-1">
              Damage notes
            </h3>
            <p className="whitespace-pre-wrap text-sm text-stone-700">
              {check.damageNotes}
            </p>
          </div>
        )}
      </div>

      <section>
        <h2 className="font-semibold text-stone-900 mb-2">
          Photos ({check.photos.length})
        </h2>
        {check.photos.length === 0 ? (
          <p className="text-sm text-stone-500">No photos attached.</p>
        ) : (
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {check.photos.map((p) => (
              <li
                key={p.id}
                className="rounded-lg bg-white border border-stone-200 overflow-hidden shadow-sm"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={p.dataUrl}
                  alt={p.caption ?? "Lorry photo"}
                  className="w-full h-auto"
                />
                {p.caption && (
                  <div className="px-3 py-2 text-sm text-stone-700">
                    {p.caption}
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
