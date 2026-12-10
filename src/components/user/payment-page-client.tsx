"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock3,
  Copy,
  CreditCard,
  FileText,
  Info,
  Upload,
} from "lucide-react";
import ClientDashboardShell from "@/components/user/client-dashboard-shell";
import { usePaymentBooking } from "@/components/user/use-payment-booking";
import {
  createOrReusePaymentTransaction,
  getPaymentInstallments,
  getTransactionTotal,
  submitManualPaymentProof,
  updatePaymentTransactionStatus,
  writePaymentSimulation,
  type PaymentBooking,
  type PaymentCustomer,
  type PaymentInstallment,
  type PaymentInstallmentId,
  type PaymentMethod,
  type PaymentStatus,
  type PaymentTransaction,
} from "@/lib/payments/payment-simulation";

const isDevelopment = process.env.NODE_ENV !== "production";

type PaymentPageMode = "details" | "checkout" | "transaction";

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

function formatDateTime(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function paymentStatusLabel(status: PaymentStatus) {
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

function paymentStatusStyle(status: PaymentStatus) {
  const styles: Record<PaymentStatus, string> = {
    PENDING: "bg-[#fff4df] text-[#855600]",
    UNDER_REVIEW: "bg-[#fff4df] text-[#855600]",
    PAID: "bg-[#eaf5ed] text-[#356744]",
    FAILED: "bg-[#fcebea] text-[#9b3b34]",
    EXPIRED: "bg-[#f2f3f5] text-[#626c7a]",
    REJECTED: "bg-[#fcebea] text-[#9b3b34]",
  };
  return styles[status];
}

function getInstallmentPaidAmount(
  transactions: PaymentTransaction[],
  booking: PaymentBooking,
  installmentId: PaymentInstallmentId,
) {
  return transactions
    .filter((transaction) =>
      transaction.bookingId === booking.id &&
      transaction.userId === booking.userId &&
      transaction.installmentId === installmentId &&
      transaction.status === "PAID"
    )
    .reduce((sum, transaction) => sum + transaction.amount, 0);
}

function getNextInstallment(
  installments: PaymentInstallment[],
  transactions: PaymentTransaction[],
  booking: PaymentBooking,
) {
  return installments.find((installment) =>
    getInstallmentPaidAmount(transactions, booking, installment.id) < installment.amount
  ) ?? null;
}

function TransactionHistory({
  transactions,
  bookingId,
}: {
  transactions: PaymentTransaction[];
  bookingId: string;
}) {
  const rows = transactions
    .filter((transaction) => transaction.bookingId === bookingId)
    .sort((left, right) =>
      new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime()
    );

  if (rows.length === 0) {
    return <p className="rounded-lg bg-[#f6f8fb] px-4 py-3 text-[11px] text-[#687181]">Belum ada transaksi.</p>;
  }

  return (
    <div className="divide-y divide-[#edf0f4] rounded-lg border border-[#e7eaf0] bg-white">
      {rows.map((transaction) => (
        <Link
          key={transaction.id}
          href={`/dashboard/pembayaran/${encodeURIComponent(bookingId)}/transaksi/${encodeURIComponent(transaction.id)}`}
          className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 hover:bg-[#f8f9fb]"
        >
          <span>
            <strong className="block text-[11px]">{transaction.installmentLabel}</strong>
            <small className="mt-1 block text-[10px] text-[#687181]">
              {transaction.methodLabel} · {formatDateTime(transaction.createdAt)}
            </small>
          </span>
          <span className="ml-auto text-right">
            <strong className="block text-[11px]">{formatCurrency(transaction.amount)}</strong>
            <small className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[9px] font-semibold ${paymentStatusStyle(transaction.status)}`}>
              {paymentStatusLabel(transaction.status)}
            </small>
          </span>
        </Link>
      ))}
    </div>
  );
}

function BookingFacts({ booking }: { booking: PaymentBooking }) {
  return (
    <div className="grid gap-3 min-[621px]:grid-cols-2">
      {[
        ["Nama acara", booking.eventName],
        ["Jenis acara", booking.eventType],
        ["Tanggal acara", formatDate(booking.eventDate)],
        ["Lokasi", booking.location],
        ["Jumlah tamu", `${booking.guestCount.toLocaleString("id-ID")} orang`],
        ["Vendor", booking.vendorName],
        ["Pemesan", booking.customer.name],
        ["Kontak", booking.customer.email || booking.customer.phone || "Belum tersedia"],
      ].map(([label, value]) => (
        <div key={label} className="rounded-md bg-[#f6f8fb] px-3 py-2.5">
          <p className="text-[9px] text-[#687181]">{label}</p>
          <p className="mt-1 break-words text-[11px] font-semibold">{value}</p>
        </div>
      ))}
    </div>
  );
}

function BookingSummary({ booking }: { booking: PaymentBooking }) {
  return (
    <section className="rounded-lg border border-[#e7eaf0] bg-white p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[9px] font-bold uppercase tracking-[.12em] text-[#687181]">Ringkasan pesanan</p>
          <h2 className="mt-1 text-[14px] font-semibold">{booking.packageName}</h2>
          <p className="mt-1 text-[10px] text-[#687181]">{booking.vendorName}</p>
        </div>
        {booking.source === "demo" && (
          <span className="rounded-full bg-[#f2f3f5] px-2 py-1 text-[9px] font-semibold text-[#626c7a]">Pesanan demo</span>
        )}
      </div>
      <div className="mt-4">
        <BookingFacts booking={booking} />
      </div>
      {booking.note && (
        <div className="mt-3 rounded-md border border-[#edf0f4] px-3 py-2.5">
          <p className="text-[9px] text-[#687181]">Catatan pemesanan</p>
          <p className="mt-1 whitespace-pre-wrap text-[10px] leading-relaxed">{booking.note}</p>
        </div>
      )}
      <div className="mt-4 flex items-center justify-between border-t border-[#edf0f4] pt-3 text-[11px]">
        <span className="text-[#687181]">Total paket</span>
        <strong className="text-[14px]">{formatCurrency(booking.packagePrice)}</strong>
      </div>
    </section>
  );
}

export default function PaymentPageClient({
  mode,
  bookingId,
  transactionId,
  user,
}: {
  mode: PaymentPageMode;
  bookingId: string;
  transactionId?: string;
  user: PaymentCustomer;
}) {
  const router = useRouter();
  const { booking, store, setStore, loading, error: loadError, reload } =
    usePaymentBooking(bookingId, user);
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod>("VIRTUAL_ACCOUNT");
  const [paymentChoice, setPaymentChoice] = useState<"NEXT" | "FULL">("NEXT");
  const [actionError, setActionError] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [currentTime, setCurrentTime] = useState(0);

  const transactions = useMemo(
    () => store?.transactions.filter((transaction) =>
      transaction.bookingId === bookingId && transaction.userId === user.id
    ) ?? [],
    [bookingId, store, user.id],
  );
  const installments = useMemo(
    () => booking ? getPaymentInstallments(booking) : [],
    [booking],
  );
  const paidAmount = booking && store
    ? getTransactionTotal(store.transactions, booking.id, booking.userId, "PAID")
    : 0;
  const underReviewAmount = transactions
    .filter((transaction) => transaction.status === "UNDER_REVIEW")
    .reduce((sum, transaction) => sum + transaction.amount, 0);
  const balance = booking ? Math.max(booking.packagePrice - paidAmount, 0) : 0;
  const activeTransaction = transactions.find((transaction) =>
    transaction.status === "UNDER_REVIEW" || transaction.status === "PENDING"
  );
  const nextInstallment = booking
    ? getNextInstallment(installments, transactions, booking)
    : null;
  const transaction = transactions.find((item) => item.id === transactionId) ?? null;

  useEffect(() => {
    if (mode !== "transaction" || transaction?.status !== "PENDING") return;
    const updateTime = () => setCurrentTime(Date.now());
    updateTime();
    const timer = window.setInterval(updateTime, 1000);
    return () => window.clearInterval(timer);
  }, [mode, transaction?.id, transaction?.status]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function updateTransactionStatus(
    status: "PAID" | "FAILED" | "EXPIRED",
    note: string,
  ) {
    if (!store || !transaction) return;
    try {
      const result = updatePaymentTransactionStatus({
        store,
        transactionId: transaction.id,
        userId: user.id,
        status,
        note,
      });
      writePaymentSimulation(result.store);
      setStore(result.store);
      setActionError("");
    } catch (updateError) {
      setActionError(updateError instanceof Error ? updateError.message : "Status transaksi gagal diperbarui.");
    }
  }

  function startPayment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!store || !booking) return;
    if (!isDevelopment) {
      setActionError("Pembayaran simulasi hanya tersedia di lingkungan pengembangan.");
      return;
    }
    if (booking.bookingStatus !== "ACCEPTED") {
      setActionError("Pembayaran baru tersedia setelah vendor menerima pesanan.");
      return;
    }
    if (activeTransaction?.status === "UNDER_REVIEW") {
      setActionError("Bukti pembayaran sedang ditinjau. Tunggu hasil verifikasi sebelum membuat transaksi baru.");
      return;
    }
    const installment = nextInstallment;
    if (!installment && paymentChoice !== "FULL") {
      setActionError("Tidak ada termin yang dapat dipilih. Silakan lunasi sisa tagihan.");
      return;
    }

    const amount = paymentChoice === "FULL"
      ? balance
      : Math.min(installment?.amount ?? 0, balance);
    const installmentId: PaymentInstallmentId = paymentChoice === "FULL"
      ? "settlement"
      : installment?.id ?? "settlement";
    const installmentLabel = paymentChoice === "FULL"
      ? "Pelunasan sisa tagihan"
      : `${installment?.label ?? "Termin"} (${installment?.percentage ?? 0}%)`;
    try {
      const result = createOrReusePaymentTransaction({
        store,
        booking,
        installmentId,
        installmentLabel,
        amount,
        method: selectedMethod,
      });
      writePaymentSimulation(result.store);
      setStore(result.store);
      setActionError("");
      router.push(
        `/dashboard/pembayaran/${encodeURIComponent(booking.id)}/transaksi/${encodeURIComponent(result.transaction.id)}`,
      );
    } catch (createError) {
      setActionError(createError instanceof Error ? createError.message : "Transaksi simulasi gagal dibuat.");
    }
  }

  function chooseProof(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;
    if (!file) return;
    const allowed = ["image/jpeg", "image/png", "application/pdf"];
    if (!allowed.includes(file.type)) {
      setSelectedFile(null);
      setPreviewUrl("");
      setActionError("Bukti harus berupa JPG, PNG, atau PDF.");
      event.target.value = "";
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setSelectedFile(null);
      setPreviewUrl("");
      setActionError("Ukuran file maksimal 5 MB.");
      event.target.value = "";
      return;
    }
    setSelectedFile(file);
    setActionError("");
    setPreviewUrl((current) => {
      if (current) URL.revokeObjectURL(current);
      return file.type.startsWith("image/") ? URL.createObjectURL(file) : "";
    });
  }

  function submitProof(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!store || !transaction || !selectedFile) {
      setActionError("Pilih bukti transfer sebelum mengirim.");
      return;
    }
    try {
      const result = submitManualPaymentProof({
        store,
        transactionId: transaction.id,
        userId: user.id,
        proof: {
          fileName: selectedFile.name,
          contentType: selectedFile.type,
          size: selectedFile.size,
        },
      });
      writePaymentSimulation(result.store);
      setStore(result.store);
      setActionError("");
    } catch (submitError) {
      setActionError(submitError instanceof Error ? submitError.message : "Bukti transfer gagal dikirim.");
    }
  }

  const pageTitle = mode === "checkout"
    ? "Checkout pembayaran"
    : mode === "transaction"
      ? "Instruksi pembayaran"
      : "Detail acara dan pembayaran";

  return (
    <ClientDashboardShell displayName={user.name}>
      <main className="mx-auto max-w-[920px] space-y-5">
        <header className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[9px] font-bold uppercase tracking-[.14em] text-[#1458e7]">Pusat pembayaran</p>
            <h1 className="mt-1 text-[24px] font-bold tracking-[-.03em]">{pageTitle}</h1>
          </div>
          <Link
            href="/dashboard/pembayaran"
            className="inline-flex h-9 shrink-0 items-center gap-2 rounded-md border border-[#dce2eb] bg-white px-3 text-[10px] font-semibold text-[#101a31]"
          >
            <ArrowLeft size={13} aria-hidden="true" />
            Riwayat
          </Link>
        </header>

        {isDevelopment && (
          <p className="rounded-lg border border-[#dce2eb] bg-white px-4 py-3 text-[11px] leading-relaxed text-[#566071]">
            Simulasi frontend lokal. Tidak ada uang yang diproses; status hanya berlaku di browser ini.
          </p>
        )}

        {loadError && (
          <div role="alert" className="rounded-lg border border-[#efb7b0] bg-white px-4 py-3 text-[12px] text-[#9d3127]">
            {loadError}
            <button type="button" onClick={() => void reload()} className="ml-3 font-semibold underline">Coba lagi</button>
          </div>
        )}

        {loading ? (
          <p role="status" className="rounded-lg border border-[#e7eaf0] bg-white p-5 text-[12px] text-[#687181]">Memuat detail pesanan...</p>
        ) : !booking ? (
          <div className="rounded-lg border border-[#e7eaf0] bg-white px-5 py-10 text-center">
            <p className="text-[13px] font-semibold">Pesanan tidak ditemukan.</p>
            <p className="mt-1 text-[11px] text-[#687181]">Pastikan Anda membuka pesanan dari akun yang benar.</p>
            <Link href="/dashboard/pembayaran" className="mt-4 inline-flex h-9 items-center rounded-md bg-[#101a31] px-4 text-[10px] font-semibold text-white">Kembali ke pembayaran</Link>
          </div>
        ) : (
          <>
            <BookingSummary booking={booking} />

            {mode === "details" && (
              <>
                <section className="rounded-lg border border-[#e7eaf0] bg-white p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h2 className="text-[13px] font-semibold">Status pembayaran</h2>
                      <p className="mt-1 text-[10px] text-[#687181]">
                        Status pesanan: {booking.bookingStatus === "ACCEPTED" ? "Diterima vendor" : booking.bookingStatus === "PENDING" ? "Menunggu konfirmasi vendor" : "Ditolak"}
                      </p>
                    </div>
                    {booking.bookingStatus === "ACCEPTED" && (
                      <span className={`rounded-full px-2.5 py-1 text-[9px] font-semibold ${
                        balance === 0 ? "bg-[#eaf5ed] text-[#356744]" : "bg-[#edf3ff] text-[#2459c5]"
                      }`}>
                        {balance === 0
                          ? "Lunas"
                          : activeTransaction?.status === "UNDER_REVIEW"
                            ? "Menunggu verifikasi"
                            : activeTransaction?.status === "PENDING"
                              ? "Menunggu pembayaran"
                              : paidAmount > 0
                                ? "Pembayaran sebagian"
                                : "Belum lunas"}
                      </span>
                    )}
                  </div>
                  {booking.bookingStatus !== "ACCEPTED" ? (
                    <p className="mt-4 rounded-md bg-[#f6f8fb] px-3 py-3 text-[11px] leading-relaxed text-[#566071]">
                      Tagihan belum dapat dibayar. Pembayaran akan terbuka setelah vendor menerima pesanan.
                    </p>
                  ) : (
                    <div className="mt-4 grid gap-2 min-[621px]:grid-cols-3">
                      {[
                        ["Total paket", booking.packagePrice],
                        ["Sudah dibayar", paidAmount],
                        ["Sisa tagihan", balance],
                      ].map(([label, amount]) => (
                        <div key={String(label)} className="rounded-md bg-[#f6f8fb] px-3 py-2.5">
                          <p className="text-[9px] text-[#687181]">{String(label)}</p>
                          <p className="mt-1 text-[12px] font-bold">{formatCurrency(Number(amount))}</p>
                        </div>
                      ))}
                    </div>
                  )}
                  {underReviewAmount > 0 && (
                    <p className="mt-3 rounded-md bg-[#fff8e9] px-3 py-2.5 text-[10px] leading-relaxed text-[#855600]">
                      {formatCurrency(underReviewAmount)} sedang menunggu verifikasi admin dan belum dihitung sebagai pembayaran lunas.
                    </p>
                  )}
                  {booking.bookingStatus === "ACCEPTED" && balance > 0 && isDevelopment && (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {activeTransaction ? (
                        <Link
                          href={`/dashboard/pembayaran/${encodeURIComponent(booking.id)}/transaksi/${encodeURIComponent(activeTransaction.id)}`}
                          className="inline-flex h-10 items-center gap-2 rounded-md bg-[#101a31] px-4 text-[10px] font-semibold text-white"
                        >
                          {activeTransaction.status === "UNDER_REVIEW" ? "Lihat verifikasi" : "Lanjutkan pembayaran"}
                          <ArrowRight size={13} aria-hidden="true" />
                        </Link>
                      ) : (
                        <Link
                          href={`/dashboard/pembayaran/${encodeURIComponent(booking.id)}/checkout`}
                          className="inline-flex h-10 items-center gap-2 rounded-md bg-[#101a31] px-4 text-[10px] font-semibold text-white"
                        >
                          Bayar sekarang
                          <ArrowRight size={13} aria-hidden="true" />
                        </Link>
                      )}
                    </div>
                  )}
                  {booking.bookingStatus === "ACCEPTED" && balance > 0 && !isDevelopment && (
                    <p className="mt-4 rounded-md bg-[#f6f8fb] px-3 py-3 text-[10px] leading-relaxed text-[#566071]">
                      Pembayaran online belum tersedia. Alur ini hanya aktif sebagai simulasi di lingkungan pengembangan.
                    </p>
                  )}
                </section>

                <section className="rounded-lg border border-[#e7eaf0] bg-white p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <h2 className="text-[13px] font-semibold">Jadwal pembayaran</h2>
                      <p className="mt-1 text-[10px] text-[#687181]">Jadwal contoh yang dapat disesuaikan saat kebijakan pembayaran ditetapkan.</p>
                    </div>
                    <Link href={`/invoice/${encodeURIComponent(booking.id)}`} className="inline-flex h-9 items-center gap-2 rounded-md border border-[#dce2eb] px-3 text-[10px] font-semibold">
                      <FileText size={13} aria-hidden="true" />
                      Invoice
                    </Link>
                  </div>
                  <div className="mt-4 divide-y divide-[#edf0f4]">
                    {installments.map((installment) => {
                      const installmentPaid = getInstallmentPaidAmount(transactions, booking, installment.id);
                      return (
                        <div key={installment.id} className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                          <div>
                            <p className="text-[11px] font-semibold">{installment.label} · {installment.percentage}%</p>
                            <p className="mt-1 text-[10px] text-[#687181]">
                              {installment.dueLabel}{installment.dueDate ? ` · ${formatDate(installment.dueDate)}` : ""}
                            </p>
                          </div>
                          <div className="text-right">
                            <strong className="block text-[11px]">{formatCurrency(installment.amount)}</strong>
                            <span className={`mt-1 inline-block text-[9px] font-semibold ${installmentPaid >= installment.amount ? "text-[#356744]" : "text-[#687181]"}`}>
                              {installmentPaid >= installment.amount ? "Lunas" : installmentPaid > 0 ? `Dibayar ${formatCurrency(installmentPaid)}` : "Belum dibayar"}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>

                <section>
                  <div className="mb-3 flex items-end justify-between gap-3">
                    <div>
                      <h2 className="text-[13px] font-semibold">Riwayat transaksi</h2>
                      <p className="mt-1 text-[10px] text-[#687181]">Percobaan gagal atau kedaluwarsa tetap tersimpan.</p>
                    </div>
                    <span className="text-[10px] text-[#687181]">{transactions.length} transaksi</span>
                  </div>
                  <TransactionHistory transactions={transactions} bookingId={booking.id} />
                </section>
              </>
            )}

            {mode === "checkout" && (
              <section className="grid gap-4 min-[900px]:grid-cols-[1fr_300px]">
                <form onSubmit={startPayment} className="rounded-lg border border-[#e7eaf0] bg-white p-4">
                  <h2 className="text-[13px] font-semibold">Pilih jumlah pembayaran</h2>
                  {booking.bookingStatus !== "ACCEPTED" ? (
                    <p className="mt-3 rounded-md bg-[#fff8e9] px-3 py-3 text-[11px] text-[#855600]">Pesanan belum diterima vendor. Checkout tidak tersedia.</p>
                  ) : balance <= 0 ? (
                    <p className="mt-3 rounded-md bg-[#eaf5ed] px-3 py-3 text-[11px] text-[#356744]">Pesanan ini sudah lunas.</p>
                  ) : activeTransaction?.status === "UNDER_REVIEW" ? (
                    <div className="mt-3 rounded-md bg-[#fff8e9] px-3 py-3 text-[11px] leading-relaxed text-[#855600]">
                      Bukti transfer sebelumnya sedang ditinjau. <Link className="font-semibold underline" href={`/dashboard/pembayaran/${encodeURIComponent(booking.id)}/transaksi/${encodeURIComponent(activeTransaction.id)}`}>Lihat status</Link>
                    </div>
                  ) : !isDevelopment ? (
                    <p className="mt-3 rounded-md bg-[#f6f8fb] px-3 py-3 text-[11px] text-[#566071]">Checkout simulasi hanya tersedia di lingkungan pengembangan.</p>
                  ) : (
                    <>
                      <div className="mt-3 grid gap-2">
                        {nextInstallment && (
                          <label className="flex cursor-pointer items-start gap-3 rounded-md border border-[#dce2eb] p-3">
                            <input type="radio" name="paymentChoice" value="NEXT" checked={paymentChoice === "NEXT"} onChange={() => setPaymentChoice("NEXT")} className="mt-0.5 accent-[#1458e7]" />
                            <span className="flex-1">
                              <span className="block text-[11px] font-semibold">Bayar {nextInstallment.label.toLowerCase()} ({nextInstallment.percentage}%)</span>
                              <span className="mt-1 block text-[10px] text-[#687181]">{formatCurrency(Math.min(nextInstallment.amount, balance))}</span>
                            </span>
                          </label>
                        )}
                        <label className="flex cursor-pointer items-start gap-3 rounded-md border border-[#dce2eb] p-3">
                          <input type="radio" name="paymentChoice" value="FULL" checked={paymentChoice === "FULL"} onChange={() => setPaymentChoice("FULL")} className="mt-0.5 accent-[#1458e7]" />
                          <span className="flex-1">
                            <span className="block text-[11px] font-semibold">Lunasi seluruh sisa tagihan</span>
                            <span className="mt-1 block text-[10px] text-[#687181]">{formatCurrency(balance)}</span>
                          </span>
                        </label>
                      </div>

                      <h2 className="mt-6 text-[13px] font-semibold">Metode pembayaran</h2>
                      <div className="mt-3 grid gap-2">
                        {([
                          ["VIRTUAL_ACCOUNT", "Virtual Account", "Nomor simulasi, bukan rekening bank"],
                          ["QRIS", "QRIS", "Tampilan simulasi, tidak dapat dipindai"],
                          ["MANUAL_TRANSFER", "Transfer manual", "Unggah bukti untuk antrean verifikasi demo"],
                        ] as const).map(([method, label, description]) => (
                          <label key={method} className="flex cursor-pointer items-start gap-3 rounded-md border border-[#dce2eb] p-3">
                            <input type="radio" name="paymentMethod" value={method} checked={selectedMethod === method} onChange={() => setSelectedMethod(method)} className="mt-0.5 accent-[#1458e7]" />
                            <span>
                              <span className="block text-[11px] font-semibold">{label}</span>
                              <span className="mt-1 block text-[10px] text-[#687181]">{description}</span>
                            </span>
                          </label>
                        ))}
                      </div>
                    </>
                  )}

                  {actionError && <p role="alert" className="mt-4 text-[11px] text-[#9d3127]">{actionError}</p>}
                  {booking.bookingStatus === "ACCEPTED" && balance > 0 && activeTransaction?.status !== "UNDER_REVIEW" && isDevelopment && (
                    <button type="submit" className="mt-5 inline-flex h-10 w-full items-center justify-center gap-2 rounded-md bg-[#101a31] px-4 text-[11px] font-semibold text-white hover:bg-[#24375d]">
                      Buat instruksi pembayaran
                      <ArrowRight size={14} aria-hidden="true" />
                    </button>
                  )}
                </form>

                <aside className="h-fit rounded-lg border border-[#e7eaf0] bg-white p-4">
                  <h2 className="text-[12px] font-semibold">Rincian tagihan</h2>
                  <div className="mt-4 space-y-3 text-[10px]">
                    <div className="flex justify-between gap-3"><span className="text-[#687181]">Nilai paket</span><strong>{formatCurrency(booking.packagePrice)}</strong></div>
                    <div className="flex justify-between gap-3"><span className="text-[#687181]">Sudah dibayar</span><strong>{formatCurrency(paidAmount)}</strong></div>
                    <div className="flex justify-between gap-3 border-t border-[#edf0f4] pt-3"><span className="font-semibold">Sisa tagihan</span><strong className="text-[13px]">{formatCurrency(balance)}</strong></div>
                    {underReviewAmount > 0 && <p className="rounded-md bg-[#fff8e9] p-2 text-[9px] leading-relaxed text-[#855600]">{formatCurrency(underReviewAmount)} menunggu verifikasi dan belum mengurangi sisa tagihan.</p>}
                  </div>
                  <p className="mt-4 flex gap-2 rounded-md bg-[#f6f8fb] p-3 text-[9px] leading-relaxed text-[#566071]">
                    <Info size={13} className="mt-0.5 shrink-0" aria-hidden="true" />
                    Persentase termin contoh: 30% uang muka, 40% termin kedua, 30% pelunasan. Tidak ada biaya admin simulasi.
                  </p>
                </aside>
              </section>
            )}

            {mode === "transaction" && (
              transaction ? (
                <TransactionPanel
                  booking={booking}
                  transaction={transaction}
                  currentTime={currentTime}
                  previewUrl={previewUrl}
                  selectedFile={selectedFile}
                  actionError={actionError}
                  onActionError={setActionError}
                  onChooseProof={chooseProof}
                  onSubmitProof={submitProof}
                  onStatusChange={updateTransactionStatus}
                />
              ) : (
                <p className="rounded-lg border border-[#e7eaf0] bg-white p-5 text-[12px] text-[#687181]">Transaksi tidak ditemukan atau bukan milik akun ini.</p>
              )
            )}
          </>
        )}
      </main>
    </ClientDashboardShell>
  );
}

function TransactionPanel({
  booking,
  transaction,
  currentTime,
  previewUrl,
  selectedFile,
  actionError,
  onActionError,
  onChooseProof,
  onSubmitProof,
  onStatusChange,
}: {
  booking: PaymentBooking;
  transaction: PaymentTransaction;
  currentTime: number;
  previewUrl: string;
  selectedFile: File | null;
  actionError: string;
  onActionError: (message: string) => void;
  onChooseProof: (event: ChangeEvent<HTMLInputElement>) => void;
  onSubmitProof: (event: FormEvent<HTMLFormElement>) => void;
  onStatusChange: (status: "PAID" | "FAILED" | "EXPIRED", note: string) => void;
}) {
  const expiresAt = new Date(transaction.expiresAt).getTime();
  const remainingMs = currentTime > 0 ? Math.max(expiresAt - currentTime, 0) : 0;
  const remainingHours = Math.floor(remainingMs / (60 * 60 * 1000));
  const remainingMinutes = Math.floor((remainingMs % (60 * 60 * 1000)) / (60 * 1000));
  const remainingSeconds = Math.floor((remainingMs % (60 * 1000)) / 1000);
  const countdown = `${String(remainingHours).padStart(2, "0")}:${String(remainingMinutes).padStart(2, "0")}:${String(remainingSeconds).padStart(2, "0")}`;

  async function copyReference() {
    try {
      await navigator.clipboard.writeText(transaction.reference);
    } catch {
      onActionError("Referensi tidak dapat disalin. Salin teks secara manual.");
    }
  }

  const complete = transaction.status === "PAID";
  const isPending = transaction.status === "PENDING";
  const timeExpired = currentTime > 0 && currentTime >= expiresAt;

  return (
    <section className="space-y-4">
      <div className="rounded-lg border border-[#e7eaf0] bg-white p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-[9px] font-bold uppercase tracking-[.12em] text-[#687181]">Transaksi simulasi</p>
            <h2 className="mt-1 text-[15px] font-semibold">{transaction.installmentLabel}</h2>
            <p className="mt-1 text-[10px] text-[#687181]">{transaction.reference} · {transaction.methodLabel}</p>
          </div>
          <span className={`rounded-full px-2.5 py-1 text-[9px] font-semibold ${paymentStatusStyle(transaction.status)}`}>
            {paymentStatusLabel(transaction.status)}
          </span>
        </div>
        <div className="mt-4 flex items-center justify-between border-t border-[#edf0f4] pt-3">
          <span className="text-[10px] text-[#687181]">Jumlah transaksi</span>
          <strong className="text-[18px]">{formatCurrency(transaction.amount)}</strong>
        </div>
      </div>

      {isPending && transaction.method === "VIRTUAL_ACCOUNT" && (
        <div className="rounded-lg border border-[#e7eaf0] bg-white p-4">
          <h3 className="text-[12px] font-semibold">Instruksi Virtual Account</h3>
          <p className="mt-1 text-[10px] leading-relaxed text-[#687181]">Nomor di bawah hanya contoh tampilan. Jangan gunakan sebagai rekening transfer.</p>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-md bg-[#f6f8fb] p-3">
            <code className="break-all text-[12px] font-bold tracking-wide">SIMULASI-{transaction.reference}</code>
            <button type="button" onClick={() => void copyReference()} className="inline-flex h-8 items-center gap-2 rounded-md border border-[#dce2eb] bg-white px-2 text-[10px] font-semibold">
              <Copy size={12} aria-hidden="true" /> Salin referensi
            </button>
          </div>
          <ExpiryCountdown expiresAt={transaction.expiresAt} countdown={countdown} />
        </div>
      )}

      {isPending && transaction.method === "QRIS" && (
        <div className="rounded-lg border border-[#e7eaf0] bg-white p-4">
          <h3 className="text-[12px] font-semibold">Instruksi QRIS</h3>
          <p className="mt-1 text-[10px] text-[#687181]">Pratinjau ini bukan QR pembayaran dan tidak dapat dipindai.</p>
          <div className="mx-auto mt-4 grid size-40 place-items-center border border-dashed border-[#b8c2d0] bg-[#f6f8fb] p-4 text-center">
            <div>
              <CreditCard size={24} className="mx-auto text-[#687181]" aria-hidden="true" />
              <p className="mt-2 text-[10px] font-bold tracking-wide">QRIS SIMULASI</p>
              <p className="mt-1 text-[9px] text-[#687181]">Tidak dapat dipindai</p>
            </div>
          </div>
          <ExpiryCountdown expiresAt={transaction.expiresAt} countdown={countdown} />
        </div>
      )}

      {isPending && !timeExpired && transaction.method === "MANUAL_TRANSFER" && (
        <form onSubmit={onSubmitProof} className="rounded-lg border border-[#e7eaf0] bg-white p-4">
          <h3 className="text-[12px] font-semibold">Transfer manual simulasi</h3>
          <p className="mt-1 text-[10px] leading-relaxed text-[#687181]">Tidak ada rekening tujuan nyata. Unggah file contoh untuk menguji antrean verifikasi admin.</p>
          <label className="mt-4 block rounded-md border border-dashed border-[#b8c2d0] p-4 text-center">
            <Upload size={17} className="mx-auto text-[#687181]" aria-hidden="true" />
            <span className="mt-2 block text-[10px] font-semibold">Pilih bukti JPG, PNG, atau PDF (maks. 5 MB)</span>
            <input type="file" accept=".jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf" onChange={onChooseProof} className="mt-3 block w-full text-[10px]" />
          </label>
          <ExpiryCountdown expiresAt={transaction.expiresAt} countdown={countdown} />
          {selectedFile && (
            <div className="mt-3 rounded-md bg-[#f6f8fb] p-3">
              <p className="text-[10px] font-semibold">{selectedFile.name}</p>
              {previewUrl && <Image src={previewUrl} alt="Pratinjau bukti pembayaran" width={720} height={480} unoptimized className="mt-3 max-h-64 w-auto rounded border border-[#dce2eb] object-contain" />}
              {!previewUrl && <p className="mt-1 text-[9px] text-[#687181]">PDF · {(selectedFile.size / 1024).toFixed(0)} KB</p>}
            </div>
          )}
          {actionError && <p role="alert" className="mt-3 text-[10px] text-[#9d3127]">{actionError}</p>}
          <button type="submit" disabled={!selectedFile} className="mt-4 inline-flex h-10 w-full items-center justify-center rounded-md bg-[#101a31] px-4 text-[10px] font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50">
            Kirim untuk verifikasi simulasi
          </button>
          {isDevelopment && (
            <button type="button" onClick={() => onStatusChange("EXPIRED", "Instruksi transfer manual kedaluwarsa disimulasikan.")} className="mt-2 h-9 w-full rounded-md border border-[#dce2eb] text-[10px] font-semibold">
              Simulasikan kedaluwarsa
            </button>
          )}
        </form>
      )}

      {transaction.status === "UNDER_REVIEW" && (
        <div className="rounded-lg border border-[#edd9a6] bg-[#fffaf0] p-4">
          <h3 className="text-[12px] font-semibold text-[#704b00]">Bukti menunggu verifikasi</h3>
          <p className="mt-1 text-[10px] leading-relaxed text-[#704b00]">
            {transaction.proof?.fileName ?? "Bukti pembayaran"} telah dikirim. Admin dapat memprosesnya di antrean verifikasi simulasi.
          </p>
          <p className="mt-2 text-[9px] text-[#704b00]">File hanya disimpan sementara untuk pratinjau di browser; metadata nama file tersimpan di simulasi.</p>
        </div>
      )}

      {!isPending && transaction.status !== "UNDER_REVIEW" && (
        <div className={`rounded-lg border p-4 ${complete ? "border-[#cfe4d3] bg-[#f2faf3]" : "border-[#e7eaf0] bg-white"}`}>
          <div className="flex items-start gap-3">
            {complete ? <CheckCircle2 size={18} className="mt-0.5 text-[#356744]" aria-hidden="true" /> : <Clock3 size={18} className="mt-0.5 text-[#687181]" aria-hidden="true" />}
            <div>
              <h3 className="text-[12px] font-semibold">{complete ? "Pembayaran berhasil (simulasi)" : paymentStatusLabel(transaction.status)}</h3>
              <p className="mt-1 text-[10px] leading-relaxed text-[#687181]">
                {transaction.status === "REJECTED"
                  ? transaction.reviewNote || "Bukti tidak dapat diverifikasi. Anda dapat membuat percobaan baru."
                  : transaction.status === "FAILED"
                    ? "Percobaan pembayaran ini gagal. Status ini tersimpan di riwayat."
                    : transaction.status === "EXPIRED"
                      ? "Batas waktu instruksi berakhir. Buat transaksi baru untuk mencoba kembali."
                      : "Status tercatat sebagai hasil simulasi lokal, bukan konfirmasi dari penyedia pembayaran."}
              </p>
            </div>
          </div>
        </div>
      )}

      {isPending && transaction.method !== "MANUAL_TRANSFER" && isDevelopment && (
        <div className="rounded-lg border border-[#e7eaf0] bg-white p-4">
          <p className="text-[10px] font-semibold">Kontrol simulasi pengembangan</p>
          <p className="mt-1 text-[9px] text-[#687181]">Kontrol ini hanya mengubah status lokal; tidak menghubungi bank atau payment gateway.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {timeExpired ? (
              <button type="button" onClick={() => onStatusChange("EXPIRED", "Instruksi kedaluwarsa disimulasikan.")} className="h-9 rounded-md border border-[#dce2eb] px-3 text-[10px] font-semibold">Tandai kedaluwarsa</button>
            ) : (
              <>
                <button type="button" onClick={() => onStatusChange("PAID", "Pembayaran berhasil disimulasikan.")} className="h-9 rounded-md bg-[#245f39] px-3 text-[10px] font-semibold text-white">Simulasikan berhasil</button>
                <button type="button" onClick={() => onStatusChange("FAILED", "Pembayaran gagal disimulasikan.")} className="h-9 rounded-md border border-[#dce2eb] px-3 text-[10px] font-semibold">Simulasikan gagal</button>
                <button type="button" onClick={() => onStatusChange("EXPIRED", "Instruksi kedaluwarsa disimulasikan.")} className="h-9 rounded-md border border-[#dce2eb] px-3 text-[10px] font-semibold">Simulasikan kedaluwarsa</button>
              </>
            )}
          </div>
        </div>
      )}

      {isPending && timeExpired && transaction.method === "MANUAL_TRANSFER" && isDevelopment && (
        <div className="rounded-lg border border-[#edd9a6] bg-[#fffaf0] p-4">
          <p className="text-[10px] leading-relaxed text-[#704b00]">Batas waktu instruksi telah berakhir. Bukti baru tidak dapat dikirim untuk transaksi ini.</p>
          <button type="button" onClick={() => onStatusChange("EXPIRED", "Instruksi transfer manual kedaluwarsa.")} className="mt-3 h-9 rounded-md border border-[#e4d3a6] px-3 text-[10px] font-semibold text-[#704b00]">Tandai kedaluwarsa</button>
        </div>
      )}

      {actionError && transaction.method !== "MANUAL_TRANSFER" && (
        <p role="alert" className="text-[10px] text-[#9d3127]">{actionError}</p>
      )}

      <div className="flex flex-wrap gap-2">
        <Link href={`/dashboard/pembayaran/${encodeURIComponent(booking.id)}`} className="inline-flex h-9 items-center gap-2 rounded-md border border-[#dce2eb] bg-white px-3 text-[10px] font-semibold">
          <ArrowLeft size={13} aria-hidden="true" /> Detail tagihan
        </Link>
        {(transaction.status === "FAILED" || transaction.status === "EXPIRED" || transaction.status === "REJECTED") && (
          <Link href={`/dashboard/pembayaran/${encodeURIComponent(booking.id)}/checkout`} className="inline-flex h-9 items-center gap-2 rounded-md bg-[#101a31] px-3 text-[10px] font-semibold text-white">
            Coba pembayaran lagi <ArrowRight size={13} aria-hidden="true" />
          </Link>
        )}
        {complete && (
          <Link href={`/invoice/${encodeURIComponent(booking.id)}`} className="inline-flex h-9 items-center gap-2 rounded-md bg-[#101a31] px-3 text-[10px] font-semibold text-white">
            Lihat invoice <ArrowRight size={13} aria-hidden="true" />
          </Link>
        )}
        {isPending && (
          <Link href={`/dashboard/pembayaran/${encodeURIComponent(booking.id)}/checkout`} className="inline-flex h-9 items-center rounded-md border border-[#dce2eb] bg-white px-3 text-[10px] font-semibold">
            Ganti metode pembayaran
          </Link>
        )}
      </div>
    </section>
  );
}

function ExpiryCountdown({
  expiresAt,
  countdown,
}: {
  expiresAt: string;
  countdown: string;
}) {
  return (
    <p className="mt-4 flex items-start gap-2 rounded-md bg-[#f6f8fb] px-3 py-2.5 text-[9px] leading-relaxed text-[#566071]">
      <Clock3 size={13} className="mt-0.5 shrink-0" aria-hidden="true" />
      Berlaku hingga {formatDateTime(expiresAt)} · sisa waktu {countdown}
    </p>
  );
}
