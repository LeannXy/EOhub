import { redirect } from "next/navigation";
import { Suspense } from "react";
import { requireRolePage } from "@/server/lib/require-role-page";

async function EventDetailRedirect() {
  await requireRolePage(["USER", "CLIENT_CORPORATE"]);
  return redirect("/dashboard/acara-saya");
}

export default function EventDetailPage() {
  return (
    <Suspense fallback={<main className="min-h-screen bg-[#f7f9fb]" />}>
      <EventDetailRedirect />
    </Suspense>
  );
}