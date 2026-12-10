import { Suspense } from "react";
<<<<<<< HEAD
import PaymentPageClient from "@/components/user/payment-page-client";
import { requireRolePage } from "@/server/lib/require-role-page";

async function EventDetails({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireRolePage(["USER"]);
  return (
    <PaymentPageClient
      mode="details"
      bookingId={id}
      user={{
        id: user.id,
        name: user.username,
        email: user.email,
        phone: user.phone,
      }}
    />
  );
}

export default function EventDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<main className="p-8 text-sm text-muted">Memuat detail acara...</main>}>
      <EventDetails params={params} />
=======
import { redirect } from "next/navigation";
import { requireRolePage } from "@/server/lib/require-role-page";

async function EventDetailRedirect() {
  await requireRolePage(["USER", "CLIENT_CORPORATE"]);
  return redirect("/dashboard/acara-saya");
}

export default function EventDetailPage() {
  return (
    <Suspense fallback={<main className="min-h-screen bg-[#f7f9fb]" />}>
      <EventDetailRedirect />
>>>>>>> f356c5b95d0c72caff868235eca36efbc595fb0d
    </Suspense>
  );
}