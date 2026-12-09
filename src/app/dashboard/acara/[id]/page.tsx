import { Suspense } from "react";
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
    </Suspense>
  );
}
