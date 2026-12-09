import { Suspense } from "react";
import PaymentPageClient from "@/components/user/payment-page-client";
import { requireRolePage } from "@/server/lib/require-role-page";

async function CheckoutPageContent({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  const { orderId } = await params;
  const user = await requireRolePage(["USER"]);
  return (
    <PaymentPageClient
      mode="checkout"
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

export default function CheckoutPage({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  return (
    <Suspense fallback={<main className="p-8 text-sm text-muted">Memuat checkout...</main>}>
      <CheckoutPageContent params={params} />
    </Suspense>
  );
}
