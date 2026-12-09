import PaymentVerification from "@/components/admin/payment-verification";

export default function PaymentVerificationPage() {
  if (process.env.NODE_ENV === "production") {
    return (
      <section className="rounded-xl border border-line bg-white p-6">
        <h1 className="text-xl font-bold text-navy">Verifikasi simulasi tidak tersedia</h1>
        <p className="mt-2 text-sm text-muted">
          Modul ini hanya digunakan untuk menguji alur frontend di lingkungan pengembangan.
        </p>
      </section>
    );
  }
  return <PaymentVerification />;
}
