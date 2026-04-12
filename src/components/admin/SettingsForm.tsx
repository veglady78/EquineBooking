"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, CheckCircle } from "lucide-react";

interface Props {
  settings: Record<string, string>;
}

export function SettingsForm({ settings }: Props) {
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);
  const [form, setForm] = useState({
    cancellation_full_refund_hours: settings.cancellation_full_refund_hours ?? "48",
    cancellation_partial_refund_hours: settings.cancellation_partial_refund_hours ?? "24",
    cancellation_partial_refund_percent: settings.cancellation_partial_refund_percent ?? "50",
    booking_deposit_percent: settings.booking_deposit_percent ?? "0",
    school_name: settings.school_name ?? "Sherrifs Mountain Stables",
    school_email: settings.school_email ?? "",
    school_phone: settings.school_phone ?? "",
  });

  function update(key: string, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setSaved(false);

    const res = await fetch("/api/v1/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    setLoading(false);
    if (res.ok) {
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    }
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Cancellation Policy</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label>Full refund if cancelled more than X hours before lesson</Label>
            <Input
              type="number"
              min="0"
              value={form.cancellation_full_refund_hours}
              onChange={(e) => update("cancellation_full_refund_hours", e.target.value)}
            />
            <p className="text-xs text-stone-400">Default: 48 hours</p>
          </div>
          <div className="space-y-1.5">
            <Label>Partial refund cutoff (hours before lesson)</Label>
            <Input
              type="number"
              min="0"
              value={form.cancellation_partial_refund_hours}
              onChange={(e) => update("cancellation_partial_refund_hours", e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Partial refund percentage (%)</Label>
            <Input
              type="number"
              min="0"
              max="100"
              value={form.cancellation_partial_refund_percent}
              onChange={(e) => update("cancellation_partial_refund_percent", e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">School Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label>School Name</Label>
            <Input
              value={form.school_name}
              onChange={(e) => update("school_name", e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Contact Email</Label>
            <Input
              type="email"
              value={form.school_email}
              onChange={(e) => update("school_email", e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Phone Number</Label>
            <Input
              type="tel"
              value={form.school_phone}
              onChange={(e) => update("school_phone", e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      <div className="flex items-center gap-3">
        <Button type="submit" disabled={loading}>
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          Save Settings
        </Button>
        {saved && (
          <span className="flex items-center gap-1 text-emerald-600 text-sm">
            <CheckCircle className="h-4 w-4" />
            Saved
          </span>
        )}
      </div>
    </form>
  );
}
