"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Camera, Loader2, Trash2, Plus } from "lucide-react";

type Photo = {
  id: string;
  dataUrl: string;
  caption: string;
  sizeBytes: number;
};

type Severity = "NONE" | "MINOR" | "MODERATE" | "SEVERE";

const MAX_PHOTOS = 12;
const MAX_DIMENSION = 1600; // longest edge, px
const JPEG_QUALITY = 0.8;

// Read a File and downscale it to a JPEG data URL with bounded dimensions.
// Keeps base64 payloads small enough to POST as JSON without hitting body
// limits, and strips most metadata in the process.
async function fileToDownscaledDataUrl(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const { width, height } = bitmap;
  const scale = Math.min(1, MAX_DIMENSION / Math.max(width, height));
  const targetW = Math.round(width * scale);
  const targetH = Math.round(height * scale);

  const canvas = document.createElement("canvas");
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas not supported");
  ctx.drawImage(bitmap, 0, 0, targetW, targetH);
  bitmap.close?.();
  return canvas.toDataURL("image/jpeg", JPEG_QUALITY);
}

export function CheckForm({
  lorryId,
  disabled,
}: {
  lorryId: string;
  disabled?: boolean;
}) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [photos, setPhotos] = useState<Photo[]>([]);
  const [hasDamage, setHasDamage] = useState(false);
  const [severity, setSeverity] = useState<Severity>("NONE");
  const [damageNotes, setDamageNotes] = useState("");
  const [location, setLocation] = useState("");
  const [odometerKm, setOdometerKm] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    setError(null);
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;

    setProcessing(true);
    try {
      const newPhotos: Photo[] = [];
      for (const f of files) {
        if (photos.length + newPhotos.length >= MAX_PHOTOS) {
          setError(`You can attach at most ${MAX_PHOTOS} photos.`);
          break;
        }
        const dataUrl = await fileToDownscaledDataUrl(f);
        newPhotos.push({
          id: crypto.randomUUID(),
          dataUrl,
          caption: "",
          sizeBytes: dataUrl.length,
        });
      }
      setPhotos((prev) => [...prev, ...newPhotos]);
    } catch (err) {
      console.error(err);
      setError("Could not process one of the photos. Please try again.");
    } finally {
      setProcessing(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  function removePhoto(id: string) {
    setPhotos((prev) => prev.filter((p) => p.id !== id));
  }

  function updateCaption(id: string, caption: string) {
    setPhotos((prev) => prev.map((p) => (p.id === id ? { ...p, caption } : p)));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (disabled) return;
    setError(null);

    if (hasDamage && photos.length === 0) {
      setError("Please attach at least one photo of the damage.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/v1/lorry-checks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lorryId,
          hasDamage,
          severity: hasDamage ? severity : "NONE",
          damageNotes: damageNotes || undefined,
          location: location || undefined,
          odometerKm: odometerKm ? Number(odometerKm) : undefined,
          photos: photos.map((p) => ({
            dataUrl: p.dataUrl,
            caption: p.caption || undefined,
          })),
        }),
      });
      const json = await res.json();
      if (!json.success) {
        setError(json.error?.message ?? "Could not save check.");
        setSubmitting(false);
        return;
      }
      router.push(`/lorry-tracker/audit/${json.data.id}`);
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
      className="space-y-5 rounded-lg bg-white border border-stone-200 p-5 shadow-sm"
    >
      <fieldset className="space-y-2" disabled={disabled || submitting}>
        <legend className="font-semibold text-stone-900">1. Photos</legend>
        <p className="text-sm text-stone-500">
          Take photos of every side of the lorry. Add notes on any photo showing
          damage.
        </p>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          multiple
          className="hidden"
          onChange={handleFileChange}
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={disabled || submitting || processing || photos.length >= MAX_PHOTOS}
          className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-emerald-700 text-white px-4 py-3 font-medium hover:bg-emerald-800 disabled:opacity-50"
        >
          {processing ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" /> Processing…
            </>
          ) : (
            <>
              <Camera className="h-5 w-5" /> Take / add photos ({photos.length}/
              {MAX_PHOTOS})
            </>
          )}
        </button>

        {photos.length > 0 && (
          <ul className="grid grid-cols-2 gap-3 mt-3">
            {photos.map((p) => (
              <li
                key={p.id}
                className="rounded-md border border-stone-200 overflow-hidden bg-stone-50"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={p.dataUrl}
                  alt="Lorry"
                  className="w-full h-32 object-cover"
                />
                <div className="p-2 space-y-2">
                  <input
                    type="text"
                    placeholder="Caption (e.g. nearside front)"
                    value={p.caption}
                    onChange={(e) => updateCaption(p.id, e.target.value)}
                    className="w-full text-xs px-2 py-1 border border-stone-200 rounded"
                  />
                  <button
                    type="button"
                    onClick={() => removePhoto(p.id)}
                    className="text-xs text-red-600 hover:text-red-700 inline-flex items-center gap-1"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Remove
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </fieldset>

      <fieldset className="space-y-3" disabled={disabled || submitting}>
        <legend className="font-semibold text-stone-900">2. Damage</legend>

        <label className="flex items-start gap-2">
          <input
            type="checkbox"
            checked={hasDamage}
            onChange={(e) => {
              setHasDamage(e.target.checked);
              if (!e.target.checked) setSeverity("NONE");
              else if (severity === "NONE") setSeverity("MINOR");
            }}
            className="mt-1 h-4 w-4"
          />
          <span className="text-sm text-stone-800">
            Damage observed on this lorry
          </span>
        </label>

        {hasDamage && (
          <>
            <label className="block text-sm">
              <span className="text-stone-700">Severity</span>
              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value as Severity)}
                className="mt-1 w-full px-3 py-2 border border-stone-200 rounded"
              >
                <option value="MINOR">Minor (cosmetic / scratches)</option>
                <option value="MODERATE">Moderate (dents / lights)</option>
                <option value="SEVERE">Severe (structural / unsafe)</option>
              </select>
            </label>

            <label className="block text-sm">
              <span className="text-stone-700">Damage notes</span>
              <textarea
                value={damageNotes}
                onChange={(e) => setDamageNotes(e.target.value)}
                rows={4}
                placeholder="Describe what was damaged and where on the lorry."
                className="mt-1 w-full px-3 py-2 border border-stone-200 rounded"
              />
            </label>
          </>
        )}
      </fieldset>

      <fieldset className="space-y-3" disabled={disabled || submitting}>
        <legend className="font-semibold text-stone-900">3. Details</legend>

        <label className="block text-sm">
          <span className="text-stone-700">Location of inspection</span>
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="e.g. Yard 2, Birmingham"
            className="mt-1 w-full px-3 py-2 border border-stone-200 rounded"
          />
        </label>

        <label className="block text-sm">
          <span className="text-stone-700">Odometer (km, optional)</span>
          <input
            type="number"
            inputMode="numeric"
            value={odometerKm}
            onChange={(e) => setOdometerKm(e.target.value)}
            min={0}
            className="mt-1 w-full px-3 py-2 border border-stone-200 rounded"
          />
        </label>
      </fieldset>

      {error && (
        <div className="rounded bg-red-50 border border-red-200 p-3 text-sm text-red-800">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={disabled || submitting || processing}
        className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-emerald-700 text-white px-4 py-3 font-semibold hover:bg-emerald-800 disabled:opacity-50"
      >
        {submitting ? (
          <>
            <Loader2 className="h-5 w-5 animate-spin" /> Saving…
          </>
        ) : (
          <>
            <Plus className="h-5 w-5" /> Submit weekly check
          </>
        )}
      </button>
    </form>
  );
}
