import { Suspense } from "react";
import PaymentInvoiceClient from "@/components/user/payment-invoice-client";
import { requireRolePage } from "@/server/lib/require-role-page";

async function InvoiceContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireRolePage(["USER"]);
  return (
    <PaymentInvoiceClient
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

export default function InvoicePage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<main className="p-8 text-sm text-muted">Memuat invoice...</main>}>
      <InvoiceContent params={params} />
    </Suspense>
  );
}
