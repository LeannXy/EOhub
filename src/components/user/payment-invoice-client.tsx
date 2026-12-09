"use client";

import Link from "next/link";
import { ArrowLeft, Printer } from "lucide-react";
import ClientDashboardShell from "@/components/user/client-dashboard-shell";
import { usePaymentBooking } from "@/components/user/use-payment-booking";
import {
  getPaymentInstallments,
  getTransactionTotal,
  type PaymentCustomer,
  type PaymentStatus,
} from "@/lib/payments/payment-simulation";

function formatCurrency(value: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

function formatDate(value: string) {
  const date = new Date(`${value.slice(0, 10)}T12:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

function statusLabel(status: PaymentStatus) {
  const labels: Record<PaymentStatus, string> = {
    PENDING: "Menunggu pembayaran",
    UNDER_REVIEW: "Menunggu verifikasi",
    PAID: "Berhasil (simulasi)",
    FAILED: "Gagal",
    EXPIRED: "Kedaluwarsa",
    REJECTED: "Bukti ditolak",
  };
  return labels[status];
}

export default function PaymentInvoiceClient({
  bookingId,
  user,
}: {
  bookingId: string;
  user: PaymentCustomer;
}) {
  const { booking, store, loading, error, reload } = usePaymentBooking(bookingId, user);
  const transactions = store?.transactions.filter((transaction) =>
    transaction.bookingId === bookingId && transaction.userId === user.id
  ) ?? [];
  const paid = booking && store
    ? getTransactionTotal(store.transactions, booking.id, user.id, "PAID")
    : 0;
  const balance = booking ? Math.max(booking.packagePrice - paid, 0) : 0;
  const underReview = transactions
    .filter((transaction) => transaction.status === "UNDER_REVIEW")
    .reduce((sum, transaction) => sum + transaction.amount, 0);
  const latestStatus = transactions[0]?.status;
  const hasReview = underReview > 0;
  const hasPending = transactions.some((transaction) => transaction.status === "PENDING");
  const installments = booking ? getPaymentInstallments(booking) : [];
  const invoiceNumber = booking
    ? `EOH-${booking.id.slice(-8).toUpperCase()}`
    : "";

  return (
    <ClientDashboardShell displayName={user.name}>
      <main className="mx-auto max-w-[820px]">
        <div className="no-print mb-4 flex items-center justify-between gap-3">
          <Link href="/dashboard/pembayaran" className="inline-flex h-9 items-center gap-2 text-[10px] font-semibold text-[#566071]">
            <ArrowLeft size={14} aria-hidden="true" /> Riwayat pembayaran
          </Link>
          {booking && (
            <button type="button" onClick={() => window.print()} className="inline-flex h-9 items-center gap-2 rounded-md border border-[#dce2eb] bg-white px-3 text-[10px] font-semibold">
              <Printer size={14} aria-hidden="true" /> Cetak / Simpan PDF
            </button>
          )}
        </div>

        {loading ? (
          <p role="status" className="rounded-lg border border-[#e7eaf0] bg-white p-5 text-[12px] text-[#687181]">Memuat invoice...</p>
        ) : error ? (
          <div role="alert" className="rounded-lg border border-[#efb7b0] bg-white p-5 text-[12px] text-[#9d3127]">
            {error}
            <button type="button" onClick={() => void reload()} className="ml-3 font-semibold underline">Coba lagi</button>
          </div>
        ) : !booking ? (
          <div className="rounded-lg border border-[#e7eaf0] bg-white px-5 py-10 text-center">
            <p className="text-[13px] font-semibold">Pesanan tidak ditemukan.</p>
            <p className="mt-1 text-[11px] text-[#687181]">Invoice hanya dapat dilihat oleh pemilik pesanan.</p>
          </div>
        ) : (
          <article className="rounded-lg border border-[#e7eaf0] bg-white p-5 min-[621px]:p-8">
            <header className="flex flex-wrap items-start justify-between gap-4 border-b border-[#edf0f4] pb-5">
              <div>
                <p className="text-[9px] font-bold uppercase tracking-[.14em] text-[#1458e7]">Tagihan EOHub · Simulasi</p>
                <h1 className="mt-1 text-[22px] font-bold tracking-[-.03em]">Ringkasan pembayaran</h1>
                <p className="mt-1 text-[10px] text-[#687181]">Nomor dokumen {invoiceNumber}</p>
              </div>
              <span className={`rounded-full px-2.5 py-1 text-[9px] font-semibold ${
                paid >= booking.packagePrice
                  ? "bg-[#eaf5ed] text-[#356744]"
                  : latestStatus === "UNDER_REVIEW"
                    ? "bg-[#fff4df] text-[#855600]"
                    : "bg-[#f2f3f5] text-[#626c7a]"
              }`}>
                {paid >= booking.packagePrice
                  ? "Lunas (simulasi)"
                  : hasReview
                    ? "Menunggu verifikasi"
                    : hasPending
                      ? "Menunggu pembayaran"
                    : paid > 0
                      ? "Pembayaran sebagian"
                      : latestStatus
                    ? statusLabel(latestStatus)
                    : "Belum ada pembayaran"}
              </span>
            </header>

            <div className="mt-5 grid gap-4 text-[10px] min-[621px]:grid-cols-2">
              <div>
                <p className="text-[#687181]">Pemesan</p>
                <p className="mt-1 font-semibold">{booking.customer.name}</p>
                <p className="mt-0.5 text-[#687181]">{booking.customer.email || booking.customer.phone || "Kontak belum tersedia"}</p>
              </div>
              <div>
                <p className="text-[#687181]">Vendor</p>
                <p className="mt-1 font-semibold">{booking.vendorName}</p>
              </div>
              <div>
                <p className="text-[#687181]">Acara</p>
                <p className="mt-1 font-semibold">{booking.eventName}</p>
                <p className="mt-0.5 text-[#687181]">{formatDate(booking.eventDate)} · {booking.location}</p>
              </div>
              <div>
                <p className="text-[#687181]">Paket</p>
                <p className="mt-1 font-semibold">{booking.packageName}</p>
                <p className="mt-0.5 text-[#687181]">{booking.guestCount.toLocaleString("id-ID")} tamu</p>
              </div>
            </div>

            <section className="mt-6 overflow-hidden rounded-md border border-[#e7eaf0]">
              <div className="flex justify-between gap-3 bg-[#f6f8fb] px-4 py-3 text-[10px] font-semibold">
                <span>Rincian tagihan</span><span>Jumlah</span>
              </div>
              <div className="flex justify-between gap-3 border-t border-[#edf0f4] px-4 py-3 text-[10px]">
                <span>{booking.packageName}</span><strong>{formatCurrency(booking.packagePrice)}</strong>
              </div>
              <div className="flex justify-between gap-3 border-t border-[#edf0f4] px-4 py-3 text-[10px]">
                <span className="text-[#687181]">Pembayaran terverifikasi (simulasi)</span><strong>{formatCurrency(paid)}</strong>
              </div>
              {underReview > 0 && (
                <div className="flex justify-between gap-3 border-t border-[#edf0f4] px-4 py-3 text-[10px] text-[#855600]">
                  <span>Menunggu verifikasi admin (belum mengurangi tagihan)</span><strong>{formatCurrency(underReview)}</strong>
                </div>
              )}
              <div className="flex justify-between gap-3 border-t border-[#edf0f4] bg-[#f6f8fb] px-4 py-3 text-[11px]">
                <strong>Sisa tagihan</strong><strong>{formatCurrency(balance)}</strong>
              </div>
            </section>

            <section className="mt-6">
              <h2 className="text-[12px] font-semibold">Jadwal contoh</h2>
              <div className="mt-2 divide-y divide-[#edf0f4] rounded-md border border-[#e7eaf0]">
                {installments.map((installment) => (
                  <div key={installment.id} className="flex justify-between gap-3 px-4 py-3 text-[10px]">
                    <span>{installment.label} ({installment.percentage}%) · {installment.dueLabel}</span>
                    <strong className="shrink-0">{formatCurrency(installment.amount)}</strong>
                  </div>
                ))}
              </div>
            </section>

            <section className="mt-6">
              <h2 className="text-[12px] font-semibold">Riwayat transaksi</h2>
              {transactions.length === 0 ? (
                <p className="mt-2 rounded-md bg-[#f6f8fb] p-3 text-[10px] text-[#687181]">Belum ada transaksi yang dibuat.</p>
              ) : (
                <div className="mt-2 divide-y divide-[#edf0f4] rounded-md border border-[#e7eaf0]">
                  {transactions.map((transaction) => (
                    <div key={transaction.id} className="flex flex-wrap justify-between gap-2 px-4 py-3 text-[10px]">
                      <span>
                        <strong className="block">{transaction.installmentLabel}</strong>
                        <small className="mt-1 block text-[#687181]">{transaction.methodLabel} · {formatDate(transaction.createdAt)}</small>
                      </span>
                      <span className="text-right">
                        <strong className="block">{formatCurrency(transaction.amount)}</strong>
                        <small className="mt-1 block text-[#687181]">{statusLabel(transaction.status)}</small>
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <footer className="mt-6 border-t border-[#edf0f4] pt-4 text-[9px] leading-relaxed text-[#687181]">
              Dokumen ini merupakan ringkasan simulasi antarmuka. Bukan invoice pajak, bukti transfer, atau konfirmasi pembayaran resmi.
            </footer>
          </article>
        )}
      </main>
    </ClientDashboardShell>
  );
}
