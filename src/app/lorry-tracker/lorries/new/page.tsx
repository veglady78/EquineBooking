import { redirect } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { auth } from "@/lib/auth";
import { ArrowLeft } from "lucide-react";
import { NewLorryForm } from "./NewLorryForm";

export const metadata: Metadata = { title: "Add Lorry" };

const MANAGER_ROLES = ["TRANSPORT_MANAGER", "ADMIN", "OWNER"];

export default async function NewLorryPage() {
  const session = await auth();
  if (!session?.user) redirect("/login?callbackUrl=/lorry-tracker/lorries/new");
  if (!MANAGER_ROLES.includes(session.user.role)) {
    redirect("/lorry-tracker");
  }

  return (
    <div className="space-y-4 max-w-lg">
      <Link
        href="/lorry-tracker"
        className="inline-flex items-center gap-1 text-sm text-stone-600 hover:text-emerald-700"
      >
        <ArrowLeft className="h-4 w-4" /> Back to fleet
      </Link>
      <h1 className="text-xl font-bold text-stone-900">Add a lorry</h1>
      <NewLorryForm />
    </div>
  );
}
