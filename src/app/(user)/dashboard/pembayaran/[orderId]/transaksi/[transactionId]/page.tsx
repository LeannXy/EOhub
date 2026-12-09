import { Suspense } from "react";
import PaymentPageClient from "@/components/user/payment-page-client";
import { requireRolePage } from "@/server/lib/require-role-page";

async function PaymentTransactionContent({
  params,
}: {
  params: Promise<{ orderId: string; transactionId: string }>;
}) {
  const { orderId, transactionId } = await params;
  const user = await requireRolePage(["USER"]);
  return (
    <PaymentPageClient
      mode="transaction"
      bookingId={orderId}
      transactionId={transactionId}
      user={{
        id: user.id,
        name: user.username,
        email: user.email,
        phone: user.phone,
      }}
    />
  );
}

export default function PaymentTransactionPage({
  params,
}: {
  params: Promise<{ orderId: string; transactionId: string }>;
}) {
  return (
    <Suspense fallback={<main className="p-8 text-sm text-muted">Memuat instruksi pembayaran...</main>}>
      <PaymentTransactionContent params={params} />
    </Suspense>
  );
}
