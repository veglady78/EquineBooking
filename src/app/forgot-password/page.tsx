"use client";

import { useState } from "react";
import Link from "next/link";
import { PawPrint, Loader2, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { APP_NAME } from "@/lib/constants";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    // TODO: implement password reset email via server action
    await new Promise((r) => setTimeout(r, 800));
    setLoading(false);
    setSubmitted(true);
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-stone-50 px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 text-emerald-800 font-bold text-lg">
            <PawPrint className="h-7 w-7" />
            {APP_NAME}
          </Link>
          <h1 className="mt-4 text-2xl font-bold text-stone-900">Reset your password</h1>
          <p className="mt-1 text-stone-500">Enter your email and we&apos;ll send a reset link.</p>
        </div>

        <div className="bg-white border border-stone-200 rounded-xl p-8 shadow-sm">
          {submitted ? (
            <div className="text-center py-4">
              <CheckCircle className="h-12 w-12 text-emerald-600 mx-auto mb-4" />
              <p className="font-semibold text-stone-900 mb-2">Check your inbox</p>
              <p className="text-sm text-stone-500">
                If an account exists for <strong>{email}</strong>, you&apos;ll receive a password reset link within a few minutes.
              </p>
              <Link href="/login" className="mt-6 block">
                <Button variant="outline" className="w-full">Back to sign in</Button>
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-1.5">
                <Label htmlFor="email">Email address</Label>
                <Input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                />
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                Send reset link
              </Button>
            </form>
          )}

          {!submitted && (
            <p className="mt-6 text-center text-sm text-stone-500">
              Remembered it?{" "}
              <Link href="/login" className="text-emerald-600 font-medium hover:underline">
                Back to sign in
              </Link>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
