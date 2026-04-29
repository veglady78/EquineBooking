"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Search, X } from "lucide-react";

type Lorry = { id: string; registration: string };

export function AuditFilters({
  lorries,
  initial,
}: {
  lorries: Lorry[];
  initial: {
    q?: string;
    lorryId?: string;
    isoYear?: string;
    isoWeek?: string;
    hasDamage?: string;
  };
}) {
  const router = useRouter();
  const [q, setQ] = useState(initial.q ?? "");
  const [lorryId, setLorryId] = useState(initial.lorryId ?? "");
  const [isoYear, setIsoYear] = useState(initial.isoYear ?? "");
  const [isoWeek, setIsoWeek] = useState(initial.isoWeek ?? "");
  const [hasDamage, setHasDamage] = useState(initial.hasDamage ?? "");
  const [pending, start] = useTransition();

  function apply(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    if (lorryId) params.set("lorryId", lorryId);
    if (isoYear) params.set("isoYear", isoYear);
    if (isoWeek) params.set("isoWeek", isoWeek);
    if (hasDamage) params.set("hasDamage", hasDamage);
    start(() => {
      router.push(`/lorry-tracker/audit?${params.toString()}`);
    });
  }

  function clear() {
    setQ("");
    setLorryId("");
    setIsoYear("");
    setIsoWeek("");
    setHasDamage("");
    start(() => router.push("/lorry-tracker/audit"));
  }

  const hasFilters = q || lorryId || isoYear || isoWeek || hasDamage;

  return (
    <form
      onSubmit={apply}
      className="rounded-lg bg-white border border-stone-200 p-4 shadow-sm space-y-3"
    >
      <div className="flex items-center gap-2">
        <Search className="h-4 w-4 text-stone-400" />
        <input
          type="search"
          placeholder="Search registration, fleet number, notes, location…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="flex-1 px-3 py-2 border border-stone-200 rounded text-sm"
        />
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        <select
          value={lorryId}
          onChange={(e) => setLorryId(e.target.value)}
          className="px-2 py-2 border border-stone-200 rounded text-sm"
        >
          <option value="">All lorries</option>
          {lorries.map((l) => (
            <option key={l.id} value={l.id}>
              {l.registration}
            </option>
          ))}
        </select>
        <input
          type="number"
          placeholder="ISO year"
          value={isoYear}
          onChange={(e) => setIsoYear(e.target.value)}
          min={2000}
          max={2100}
          className="px-2 py-2 border border-stone-200 rounded text-sm"
        />
        <input
          type="number"
          placeholder="ISO week (1-53)"
          value={isoWeek}
          onChange={(e) => setIsoWeek(e.target.value)}
          min={1}
          max={53}
          className="px-2 py-2 border border-stone-200 rounded text-sm"
        />
        <select
          value={hasDamage}
          onChange={(e) => setHasDamage(e.target.value)}
          className="px-2 py-2 border border-stone-200 rounded text-sm"
        >
          <option value="">Damage status: any</option>
          <option value="true">Damage reported</option>
          <option value="false">No damage</option>
        </select>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="submit"
          disabled={pending}
          className="inline-flex items-center gap-1 rounded bg-emerald-700 text-white px-3 py-2 text-sm font-medium hover:bg-emerald-800 disabled:opacity-50"
        >
          <Search className="h-4 w-4" /> Search
        </button>
        {hasFilters && (
          <button
            type="button"
            onClick={clear}
            disabled={pending}
            className="inline-flex items-center gap-1 rounded text-stone-700 px-3 py-2 text-sm font-medium hover:bg-stone-100"
          >
            <X className="h-4 w-4" /> Clear
          </button>
        )}
      </div>
    </form>
  );
}
