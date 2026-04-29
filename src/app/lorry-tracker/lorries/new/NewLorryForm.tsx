"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plus } from "lucide-react";

export function NewLorryForm() {
  const router = useRouter();
  const [registration, setRegistration] = useState("");
  const [fleetNumber, setFleetNumber] = useState("");
  const [make, setMake] = useState("");
  const [model, setModel] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/v1/lorries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          registration,
          fleetNumber: fleetNumber || undefined,
          make: make || undefined,
          model: model || undefined,
          notes: notes || undefined,
        }),
      });
      const json = await res.json();
      if (!json.success) {
        setError(json.error?.message ?? "Could not create lorry.");
        setSubmitting(false);
        return;
      }
      router.push("/lorry-tracker");
      router.refresh();
    } catch (err) {
      console.error(err);
      setError("Network error — please try again.");
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-lg bg-white border border-stone-200 p-5 shadow-sm space-y-4"
    >
      <label className="block text-sm">
        <span className="text-stone-700">
          Registration <span className="text-red-600">*</span>
        </span>
        <input
          type="text"
          required
          value={registration}
          onChange={(e) => setRegistration(e.target.value.toUpperCase())}
          className="mt-1 w-full px-3 py-2 border border-stone-200 rounded uppercase tracking-wide"
          autoComplete="off"
          placeholder="AB12 CDE"
        />
      </label>

      <label className="block text-sm">
        <span className="text-stone-700">Fleet number</span>
        <input
          type="text"
          value={fleetNumber}
          onChange={(e) => setFleetNumber(e.target.value)}
          className="mt-1 w-full px-3 py-2 border border-stone-200 rounded"
          placeholder="e.g. L-024"
        />
      </label>

      <div className="grid grid-cols-2 gap-3">
        <label className="block text-sm">
          <span className="text-stone-700">Make</span>
          <input
            type="text"
            value={make}
            onChange={(e) => setMake(e.target.value)}
            className="mt-1 w-full px-3 py-2 border border-stone-200 rounded"
            placeholder="DAF"
          />
        </label>
        <label className="block text-sm">
          <span className="text-stone-700">Model</span>
          <input
            type="text"
            value={model}
            onChange={(e) => setModel(e.target.value)}
            className="mt-1 w-full px-3 py-2 border border-stone-200 rounded"
            placeholder="XF 480"
          />
        </label>
      </div>

      <label className="block text-sm">
        <span className="text-stone-700">Notes</span>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={3}
          className="mt-1 w-full px-3 py-2 border border-stone-200 rounded"
        />
      </label>

      {error && (
        <div className="rounded bg-red-50 border border-red-200 p-3 text-sm text-red-800">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-emerald-700 text-white px-4 py-3 font-semibold hover:bg-emerald-800 disabled:opacity-50"
      >
        {submitting ? (
          <>
            <Loader2 className="h-5 w-5 animate-spin" /> Saving…
          </>
        ) : (
          <>
            <Plus className="h-5 w-5" /> Add lorry
          </>
        )}
      </button>
    </form>
  );
}
