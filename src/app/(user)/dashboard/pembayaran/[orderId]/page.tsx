import { Suspense } from "react";
import PaymentPageClient from "@/components/user/payment-page-client";
import { requireRolePage } from "@/server/lib/require-role-page";

async function PaymentDetail({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  const { orderId } = await params;
  const user = await requireRolePage(["USER"]);
  return (
    <PaymentPageClient
      mode="details"
      bookingId={orderId}
      user={{
        id: user.id,
        name: user.username,
        email: user.email,
        phone: user.phone,
      }}
    />
  );
}

export default function PaymentDetailPage({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  return (
    <Suspense fallback={<main className="p-8 text-sm text-muted">Memuat detail pembayaran...</main>}>
      <PaymentDetail params={params} />
    </Suspense>
  );
}
