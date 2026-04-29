import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { getLorryById } from "@/server/queries/lorries";
import { findExistingCheck } from "@/server/queries/lorryChecks";
import { getIsoWeek, formatIsoWeek } from "@/lib/isoWeek";
import { CheckForm } from "./CheckForm";
import { ArrowLeft, CheckCircle2 } from "lucide-react";

export const metadata: Metadata = { title: "Record Check" };

export default async function LorryCheckPage({
  params,
}: {
  params: Promise<{ lorryId: string }>;
}) {
  const { lorryId } = await params;
  const lorry = await getLorryById(lorryId);
  if (!lorry || !lorry.isActive) notFound();

  const week = getIsoWeek(new Date());
  const existing = await findExistingCheck(lorry.id, week.isoYear, week.isoWeek);

  return (
    <div className="space-y-4">
      <Link
        href="/lorry-tracker"
        className="inline-flex items-center gap-1 text-sm text-stone-600 hover:text-emerald-700"
      >
        <ArrowLeft className="h-4 w-4" /> Back to fleet
      </Link>

      <div className="rounded-lg bg-white border border-stone-200 p-5 shadow-sm">
        <div className="flex items-baseline justify-between gap-3 flex-wrap">
          <h1 className="text-xl font-bold text-stone-900">{lorry.registration}</h1>
          <span className="text-sm text-stone-500">
            Week {formatIsoWeek(week.isoYear, week.isoWeek)}
          </span>
        </div>
        <div className="text-sm text-stone-500 mt-1">
          {[lorry.fleetNumber, lorry.make, lorry.model].filter(Boolean).join(" · ") ||
            "No fleet details recorded"}
        </div>

        {existing && (
          <div className="mt-4 rounded bg-emerald-50 border border-emerald-200 p-3 text-sm text-emerald-900 inline-flex items-start gap-2">
            <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0" />
            <span>
              A check was already submitted for this lorry this week.{" "}
              <Link
                href={`/lorry-tracker/audit/${existing.id}`}
                className="underline font-medium"
              >
                View it
              </Link>
              . Submitting again will be rejected.
            </span>
          </div>
        )}
      </div>

      <CheckForm lorryId={lorry.id} disabled={!!existing} />
    </div>
  );
}
