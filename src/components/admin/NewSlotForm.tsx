"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
// Type-only interfaces to avoid Prisma client version mismatches
interface LessonType {
  id: string;
  name: string;
  durationMinutes: number;
  priceInPence: number;
}

interface User {
  name: string | null;
}

interface Instructor {
  id: string;
  user: User;
}

interface Props {
  lessonTypes: LessonType[];
  instructors: (Instructor & { user: User })[];
}

export function NewSlotForm({ lessonTypes, instructors }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    lessonTypeId: "",
    instructorId: "",
    startDate: "",
    startTime: "",
    maxRiders: "1",
    notes: "",
  });

  function update(field: string, value: string) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const lessonType = lessonTypes.find((lt) => lt.id === form.lessonTypeId);
    if (!lessonType) {
      setError("Please select a lesson type");
      setLoading(false);
      return;
    }

    const startDateTime = new Date(`${form.startDate}T${form.startTime}`);
    const endDateTime = new Date(startDateTime.getTime() + lessonType.durationMinutes * 60 * 1000);

    const res = await fetch("/api/v1/admin/slots", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        lessonTypeId: form.lessonTypeId,
        instructorId: form.instructorId,
        startDateTime: startDateTime.toISOString(),
        maxRiders: parseInt(form.maxRiders),
        notes: form.notes || undefined,
      }),
    });

    const data = await res.json();
    setLoading(false);

    if (!data.success) {
      setError(data.error?.message ?? "Failed to create slot");
      return;
    }

    router.push("/admin/schedule");
    router.refresh();
  }

  return (
    <Card>
      <CardContent className="pt-6">
        <form onSubmit={handleSubmit} className="space-y-5">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-md">
              {error}
            </div>
          )}

          <div className="space-y-1.5">
            <Label>Lesson Type</Label>
            <Select value={form.lessonTypeId} onValueChange={(v) => update("lessonTypeId", v)}>
              <SelectTrigger>
                <SelectValue placeholder="Select lesson type" />
              </SelectTrigger>
              <SelectContent>
                {lessonTypes.map((lt) => (
                  <SelectItem key={lt.id} value={lt.id}>
                    {lt.name} ({lt.durationMinutes} min — £{(lt.priceInPence / 100).toFixed(2)})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label>Instructor</Label>
            <Select value={form.instructorId} onValueChange={(v) => update("instructorId", v)}>
              <SelectTrigger>
                <SelectValue placeholder="Select instructor" />
              </SelectTrigger>
              <SelectContent>
                {instructors.map((inst) => (
                  <SelectItem key={inst.id} value={inst.id}>
                    {inst.user.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="startDate">Date</Label>
              <Input
                id="startDate"
                type="date"
                required
                value={form.startDate}
                onChange={(e) => update("startDate", e.target.value)}
                min={new Date().toISOString().split("T")[0]}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="startTime">Start Time</Label>
              <Input
                id="startTime"
                type="time"
                required
                value={form.startTime}
                onChange={(e) => update("startTime", e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="maxRiders">Max Riders</Label>
            <Input
              id="maxRiders"
              type="number"
              min="1"
              max="20"
              required
              value={form.maxRiders}
              onChange={(e) => update("maxRiders", e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="notes">Notes (optional)</Label>
            <Input
              id="notes"
              type="text"
              value={form.notes}
              onChange={(e) => update("notes", e.target.value)}
              placeholder="Any special notes for this slot"
            />
          </div>

          <div className="flex gap-3">
            <Button type="submit" disabled={loading} className="flex-1">
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              Create Slot
            </Button>
            <Button type="button" variant="outline" onClick={() => router.back()}>
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
