"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { ArrowRight, CreditCard, ReceiptText } from "lucide-react";
import {
  createDemoPaymentBooking,
  getTransactionTotal,
  PAYMENT_STORE_EVENT,
  readPaymentSimulation,
  writePaymentSimulation,
  type PaymentBooking,
  type PaymentCustomer,
  type PaymentStatus,
} from "@/lib/payments/payment-simulation";
import {
  loadClientPaymentOrders,
  sortPaymentBookings,
} from "@/lib/payments/client-bookings";

const isDevelopment = process.env.NODE_ENV !== "production";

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
    month: "short",
    year: "numeric",
  }).format(date);
}

function getPaymentStatus(
  booking: PaymentBooking,
  transactions: ReturnType<typeof readPaymentSimulation>["transactions"],
) {
  if (booking.bookingStatus === "PENDING") {
    return { label: "Menunggu konfirmasi vendor", style: "bg-[#fff4df] text-[#855600]" };
  }
  if (booking.bookingStatus === "REJECTED") {
    return { label: "Pesanan ditolak", style: "bg-[#fcebea] text-[#9b3b34]" };
  }

  const paid = getTransactionTotal(transactions, booking.id, booking.userId, "PAID");
  if (paid >= booking.packagePrice) {
    return { label: "Lunas", style: "bg-[#eaf5ed] text-[#356744]" };
  }
  if (transactions.some((transaction) =>
    transaction.bookingId === booking.id &&
    transaction.userId === booking.userId &&
    transaction.status === "UNDER_REVIEW"
  )) {
    return { label: "Menunggu verifikasi", style: "bg-[#fff4df] text-[#855600]" };
  }
  if (transactions.some((transaction) =>
    transaction.bookingId === booking.id &&
    transaction.userId === booking.userId &&
    transaction.status === "PENDING"
  )) {
    return { label: "Menunggu pembayaran", style: "bg-[#fff4df] text-[#855600]" };
  }
  if (paid > 0) {
    return { label: "Pembayaran sebagian", style: "bg-[#edf3ff] text-[#2459c5]" };
  }

  const latest = transactions
    .filter((transaction) =>
      transaction.bookingId === booking.id &&
      transaction.userId === booking.userId
    )
    .sort((left, right) =>
      new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime()
    )[0];
  if (latest) {
    const labels: Record<PaymentStatus, string> = {
      PENDING: "Menunggu pembayaran",
      UNDER_REVIEW: "Menunggu verifikasi",
      PAID: "Lunas",
      FAILED: "Pembayaran gagal",
      EXPIRED: "Kedaluwarsa",
      REJECTED: "Bukti ditolak",
    };
    const styles: Record<PaymentStatus, string> = {
      PENDING: "bg-[#fff4df] text-[#855600]",
      UNDER_REVIEW: "bg-[#fff4df] text-[#855600]",
      PAID: "bg-[#eaf5ed] text-[#356744]",
      FAILED: "bg-[#fcebea] text-[#9b3b34]",
      EXPIRED: "bg-[#f2f3f5] text-[#626c7a]",
      REJECTED: "bg-[#fcebea] text-[#9b3b34]",
    };
    return { label: labels[latest.status], style: styles[latest.status] };
  }
  return { label: "Belum ada pembayaran", style: "bg-[#f2f3f5] text-[#626c7a]" };
}

export default function PaymentHistoryDashboard({
  user,
}: {
  user: PaymentCustomer;
}) {
  const router = useRouter();
  const [bookings, setBookings] = useState<PaymentBooking[]>([]);
  const [transactions, setTransactions] = useState<ReturnType<typeof readPaymentSimulation>["transactions"]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const reload = useCallback(async () => {
    let demoBookings: PaymentBooking[] = [];
    try {
      const store = readPaymentSimulation();
      demoBookings = store.demoBookings.filter((booking) => booking.userId === user.id);
      setBookings(demoBookings);
      setTransactions(store.transactions);

      const orders = await loadClientPaymentOrders(user);
      setBookings(sortPaymentBookings([...demoBookings, ...orders]));
      setError("");
    } catch (loadError) {
      setBookings(demoBookings);
      setError(loadError instanceof Error ? loadError.message : "Data pembayaran gagal dimuat.");
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    const loadTimer = window.setTimeout(() => void reload(), 0);
    window.addEventListener(PAYMENT_STORE_EVENT, reload);
    window.addEventListener("storage", reload);
    return () => {
      window.clearTimeout(loadTimer);
      window.removeEventListener(PAYMENT_STORE_EVENT, reload);
      window.removeEventListener("storage", reload);
    };
  }, [reload]);

  const acceptedBookings = bookings.filter(
    (booking) => booking.bookingStatus === "ACCEPTED",
  );
  const totalContract = acceptedBookings.reduce(
    (sum, booking) => sum + booking.packagePrice,
    0,
  );
  const totalPaid = acceptedBookings.reduce(
    (sum, booking) =>
      sum + getTransactionTotal(transactions, booking.id, booking.userId, "PAID"),
    0,
  );
  const outstanding = Math.max(totalContract - totalPaid, 0);

  function startDemoBooking() {
    try {
      const store = readPaymentSimulation();
      const booking = createDemoPaymentBooking(user);
      const nextStore = {
        ...store,
        demoBookings: [booking, ...store.demoBookings],
      };
      writePaymentSimulation(nextStore);
      router.push(`/dashboard/pembayaran/${encodeURIComponent(booking.id)}`);
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Pesanan demo gagal dibuat.");
    }
  }

  return (
    <section className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[9px] font-bold uppercase tracking-[.14em] text-[#1458e7]">Ruang client</p>
          <h1 className="mt-1 text-[25px] font-bold tracking-[-.03em]">Pembayaran</h1>
          <p className="mt-1 max-w-[540px] text-[12px] leading-relaxed text-[#687181]">
            Tagihan hanya tersedia untuk pesanan yang telah diterima vendor.
          </p>
        </div>
        {isDevelopment && (
          <button
            type="button"
            onClick={startDemoBooking}
            className="inline-flex h-10 items-center gap-2 rounded-md border border-[#dce2eb] bg-white px-3 text-[11px] font-semibold text-[#101a31] hover:bg-[#f6f8fb]"
          >
            <CreditCard size={14} aria-hidden="true" />
            Buat pesanan demo
          </button>
        )}
      </header>

      {isDevelopment && (
        <p className="rounded-lg border border-[#dce2eb] bg-white px-4 py-3 text-[11px] leading-relaxed text-[#566071]">
          Mode simulasi: transaksi disimpan hanya di browser ini dan bukan bukti pembayaran nyata.
        </p>
      )}

      {error && (
        <div role="alert" className="rounded-lg border border-[#efb7b0] bg-white px-4 py-3 text-[12px] text-[#9d3127]">
          {error}
          <button type="button" onClick={() => void reload()} className="ml-3 font-semibold underline">
            Coba lagi
          </button>
        </div>
      )}

      <div className="grid gap-3 min-[700px]:grid-cols-3">
        {[
          ["Total kontrak diterima", formatCurrency(totalContract)],
          ["Sudah dibayar (simulasi)", formatCurrency(totalPaid)],
          ["Sisa tagihan", formatCurrency(outstanding)],
        ].map(([label, amount]) => (
          <article key={label} className="rounded-lg border border-[#e7eaf0] bg-white p-4">
            <p className="text-[10px] text-[#687181]">{label}</p>
            <p className="mt-2 text-[18px] font-bold tracking-[-.02em]">{amount}</p>
          </article>
        ))}
      </div>

      <section aria-label="Daftar tagihan" className="overflow-hidden rounded-lg border border-[#e7eaf0] bg-white">
        <div className="flex items-center gap-2 border-b border-[#edf0f4] px-4 py-3">
          <ReceiptText size={15} className="text-[#687181]" aria-hidden="true" />
          <h2 className="text-[12px] font-semibold">Pesanan dan tagihan</h2>
        </div>
        {loading ? (
          <p role="status" className="p-5 text-[12px] text-[#687181]">Memuat pesanan...</p>
        ) : bookings.length === 0 ? (
          <div className="px-5 py-10 text-center">
            <p className="text-[13px] font-semibold">Belum ada pesanan.</p>
            <p className="mt-1 text-[11px] text-[#687181]">Pesanan yang diterima vendor akan muncul di sini.</p>
          </div>
        ) : (
          <div className="divide-y divide-[#edf0f4]">
            {bookings.map((booking) => {
              const status = getPaymentStatus(booking, transactions);
              const paid = getTransactionTotal(transactions, booking.id, booking.userId, "PAID");
              const canPay = booking.bookingStatus === "ACCEPTED";
              return (
                <article key={booking.id} className="grid gap-3 px-4 py-4 min-[700px]:grid-cols-[1fr_auto] min-[700px]:items-center">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="truncate text-[12px] font-semibold">{booking.eventName}</h3>
                      {booking.source === "demo" && (
                        <span className="rounded-full bg-[#f2f3f5] px-2 py-0.5 text-[9px] font-semibold text-[#626c7a]">Demo</span>
                      )}
                      <span className={`rounded-full px-2 py-0.5 text-[9px] font-semibold ${status.style}`}>{status.label}</span>
                    </div>
                    <p className="mt-1 text-[10px] text-[#687181]">
                      {booking.packageName} · {booking.vendorName} · {formatDate(booking.eventDate)}
                    </p>
                    {canPay && (
                      <p className="mt-1 text-[10px] text-[#687181]">
                        Total {formatCurrency(booking.packagePrice)} · Terbayar {formatCurrency(paid)}
                      </p>
                    )}
                  </div>
                  <Link
                    href={`/dashboard/pembayaran/${encodeURIComponent(booking.id)}`}
                    className="inline-flex h-9 items-center justify-center gap-2 rounded-md bg-[#101a31] px-3 text-[10px] font-semibold text-white hover:bg-[#24375d]"
                  >
                    {canPay ? "Lihat tagihan" : "Lihat pesanan"}
                    <ArrowRight size={13} aria-hidden="true" />
                  </Link>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </section>
  );
}
