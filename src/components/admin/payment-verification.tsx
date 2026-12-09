"use client";

import { useCallback, useEffect, useState } from "react";
import {
  PAYMENT_STORE_EVENT,
  readPaymentSimulation,
  reviewManualPayment,
  writePaymentSimulation,
  type PaymentBooking,
  type PaymentSimulationStore,
  type PaymentTransaction,
} from "@/lib/payments/payment-simulation";

type AdminPackageOrder = {
  id: string;
  packageName: string;
  packagePrice: number;
  eventName: string;
  eventDate: string;
  user: { username: string; email: string };
  vendorProfile: { businessName: string };
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isAdminPackageOrder(value: unknown): value is AdminPackageOrder {
  return isRecord(value) &&
    isRecord(value.user) &&
    isRecord(value.vendorProfile) &&
    typeof value.id === "string" &&
    typeof value.packageName === "string" &&
    typeof value.packagePrice === "number" &&
    typeof value.eventName === "string" &&
    typeof value.eventDate === "string" &&
    typeof value.user.username === "string" &&
    typeof value.user.email === "string" &&
    typeof value.vendorProfile.businessName === "string";
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function mapDemoBooking(booking: PaymentBooking): AdminPackageOrder {
  return {
    id: booking.id,
    packageName: booking.packageName,
    packagePrice: booking.packagePrice,
    eventName: booking.eventName,
    eventDate: booking.eventDate,
    user: {
      username: booking.customer.name,
      email: booking.customer.email,
    },
    vendorProfile: { businessName: booking.vendorName },
  };
}

export default function PaymentVerification() {
  const [store, setStore] = useState<PaymentSimulationStore | null>(null);
  const [orders, setOrders] = useState<AdminPackageOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notes, setNotes] = useState<Record<string, string>>({});

  const refreshStore = useCallback(() => {
    try {
      setStore(readPaymentSimulation());
      setError("");
    } catch (readError) {
      setError(readError instanceof Error ? readError.message : "Data simulasi gagal dibaca.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const storeTimer = window.setTimeout(refreshStore, 0);
    window.addEventListener(PAYMENT_STORE_EVENT, refreshStore);
    window.addEventListener("storage", refreshStore);

    let active = true;
    async function loadOrders() {
      try {
        const response = await fetch("/api/admin/orders?pageSize=200");
        const result: unknown = await response.json();
        if (!response.ok || !isRecord(result) || !Array.isArray(result.items) || !result.items.every(isAdminPackageOrder)) {
          const message = isRecord(result) && typeof result.error === "string"
            ? result.error
            : "Data pesanan admin gagal dimuat.";
          throw new Error(message);
        }
        if (active) setOrders(result.items);
      } catch (loadError) {
        if (active) setError(loadError instanceof Error ? loadError.message : "Data pesanan admin gagal dimuat.");
      }
    }
    const ordersTimer = window.setTimeout(() => void loadOrders(), 0);

    return () => {
      active = false;
      window.clearTimeout(storeTimer);
      window.clearTimeout(ordersTimer);
      window.removeEventListener(PAYMENT_STORE_EVENT, refreshStore);
      window.removeEventListener("storage", refreshStore);
    };
  }, [refreshStore]);

  function decide(
    transaction: PaymentTransaction,
    status: "PAID" | "REJECTED",
  ) {
    if (!store) return;
    const note = notes[transaction.id]?.trim() ?? "";
    if (status === "REJECTED" && !note) {
      setError("Alasan penolakan wajib diisi.");
      return;
    }
    try {
      const result = reviewManualPayment({
        store,
        transactionId: transaction.id,
        status,
        note: note || "Bukti transfer disetujui pada simulasi admin.",
      });
      writePaymentSimulation(result.store);
      setStore(result.store);
      setError("");
    } catch (reviewError) {
      setError(reviewError instanceof Error ? reviewError.message : "Keputusan verifikasi gagal disimpan.");
    }
  }

  const demoBookings = store?.demoBookings ?? [];
  const queue = store?.transactions.filter((transaction) =>
    transaction.method === "MANUAL_TRANSFER" && transaction.status === "UNDER_REVIEW"
  ) ?? [];

  return (
    <section className="space-y-6">
      <header>
        <p className="mb-2 text-sm font-semibold text-electric">Alat pengembangan</p>
        <h1 className="text-3xl font-bold tracking-tight text-[#191c1e]">Verifikasi pembayaran</h1>
        <p className="mt-2 max-w-[700px] text-sm leading-relaxed text-muted">
          Antrean ini hanya membaca transaksi simulasi di localStorage browser. Keputusan tidak mengubah pesanan atau pembayaran di server.
        </p>
      </header>

      <div className="rounded-xl border border-[#e7d8ad] bg-[#fffaf0] px-4 py-3 text-xs leading-relaxed text-[#704b00]">
        Gunakan tab atau sesi admin pada browser yang sama untuk melihat bukti simulasi yang dikirim client.
      </div>

      {error && (
        <div role="alert" className="rounded-xl border border-[#efb7b0] bg-white px-4 py-3 text-sm text-[#9d3127]">
          {error}
          <button type="button" onClick={refreshStore} className="ml-3 font-semibold underline">Muat ulang</button>
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-line bg-white">
        {loading ? (
          <p role="status" className="p-5 text-sm text-muted">Memuat antrean verifikasi...</p>
        ) : queue.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-sm font-semibold text-navy">Belum ada bukti yang menunggu verifikasi.</p>
            <p className="mt-1 text-xs text-muted">Kirim bukti dari metode transfer manual pada akun client demo.</p>
          </div>
        ) : (
          <div className="divide-y divide-line">
            {queue.map((transaction) => {
              const booking = demoBookings.find((item) =>
                item.id === transaction.bookingId && item.userId === transaction.userId
              );
              const order = orders.find((item) => item.id === transaction.bookingId);
              const details = booking ? mapDemoBooking(booking) : order;
              return (
                <article key={transaction.id} className="p-4 min-[700px]:p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-[12px] font-semibold">{transaction.installmentLabel}</p>
                      <p className="mt-1 text-[10px] text-muted">{transaction.reference} · {formatDate(transaction.createdAt)}</p>
                    </div>
                    <span className="rounded-full bg-[#fff4df] px-2.5 py-1 text-[9px] font-semibold text-[#855600]">Menunggu verifikasi</span>
                  </div>

                  <div className="mt-4 grid gap-3 rounded-lg bg-[#f7f8fa] p-3 text-[10px] min-[621px]:grid-cols-2">
                    <div><p className="text-muted">Pelanggan</p><p className="mt-1 font-semibold">{details?.user.username ?? transaction.userId}</p><p className="text-muted">{details?.user.email ?? "Email tidak tersedia"}</p></div>
                    <div><p className="text-muted">Paket dan acara</p><p className="mt-1 font-semibold">{details?.packageName ?? transaction.bookingId}</p><p className="text-muted">{details?.eventName ?? "Detail pesanan tidak tersedia"} · {details ? formatDate(details.eventDate) : ""}</p></div>
                    <div><p className="text-muted">Vendor</p><p className="mt-1 font-semibold">{details?.vendorProfile.businessName ?? "Vendor tidak tersedia"}</p></div>
                    <div><p className="text-muted">Jumlah</p><p className="mt-1 font-semibold">{formatCurrency(transaction.amount)}</p></div>
                  </div>

                  <div className="mt-3 rounded-lg border border-line p-3 text-[10px]">
                    <p className="font-semibold">Lampiran</p>
                    <p className="mt-1 text-muted">
                      {transaction.proof?.fileName ?? "Nama file tidak tersedia"}
                      {transaction.proof ? ` · ${(transaction.proof.size / 1024).toFixed(0)} KB · ${transaction.proof.contentType}` : ""}
                    </p>
                    <p className="mt-1 text-[9px] leading-relaxed text-muted">File asli tidak diunggah atau disimpan ke server pada mode simulasi.</p>
                  </div>

                  <label className="mt-3 block text-[10px] font-semibold">
                    Catatan verifikasi
                    <textarea
                      value={notes[transaction.id] ?? ""}
                      onChange={(event) => setNotes((current) => ({ ...current, [transaction.id]: event.target.value }))}
                      maxLength={300}
                      placeholder="Wajib diisi jika bukti ditolak"
                      className="mt-1 min-h-16 w-full rounded-md border border-line px-3 py-2 text-[10px] font-normal outline-none focus:border-electric"
                    />
                  </label>

                  <div className="mt-3 flex flex-wrap gap-2">
                    <button type="button" onClick={() => decide(transaction, "PAID")} className="h-9 rounded-md bg-[#245f39] px-3 text-[10px] font-semibold text-white">
                      Setujui simulasi
                    </button>
                    <button type="button" onClick={() => decide(transaction, "REJECTED")} className="h-9 rounded-md border border-[#dce2eb] px-3 text-[10px] font-semibold text-[#9b3b34]">
                      Tolak bukti
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
