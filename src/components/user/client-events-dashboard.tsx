"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  CalendarDays,
  MapPin,
  Plus,
  Search,
  UsersRound,
  WalletCards,
} from "lucide-react";

type ClientPackageOrder = {
  id: string;
  packageName: string;
  packagePrice: number;
  eventName: string;
  eventType: string;
  eventDate: string;
  location: string;
  guestCount: number;
  status: "PENDING" | "ACCEPTED" | "REJECTED";
  vendorProfile: { businessName: string };
};

const tabs = [
  "Semua",
  "Draft",
  "Menunggu Verifikasi",
  "Proposal",
  "Booked",
  "Berjalan",
  "Selesai",
] as const;

type EventTab = (typeof tabs)[number];

function statusLabel(status: ClientPackageOrder["status"]) {
  if (status === "PENDING") return "Menunggu Verifikasi";
  if (status === "ACCEPTED") return "Booked";
  return "Ditolak";
}

function statusStyle(status: ClientPackageOrder["status"]) {
  if (status === "PENDING") return "bg-[#fff4df] text-[#855600]";
  if (status === "ACCEPTED") return "bg-[#eaf5ed] text-[#356744]";
  return "bg-[#fcebea] text-[#9b3b34]";
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

function formatEventDate(value: string) {
  const date = new Date(`${value}T12:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function eventMatchesTab(order: ClientPackageOrder, activeTab: EventTab) {
  if (activeTab === "Semua") return true;
  if (activeTab === "Menunggu Verifikasi") return order.status === "PENDING";
  if (activeTab === "Booked") return order.status === "ACCEPTED";
  return false;
}

export default function ClientEventsDashboard() {
  const [activeTab, setActiveTab] = useState<EventTab>("Semua");
  const [orders, setOrders] = useState<ClientPackageOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => {
    let active = true;

    fetch("/api/package-orders")
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok || !result.ok) {
          throw new Error(result.error ?? "Gagal memuat acara.");
        }
        return result.orders as ClientPackageOrder[];
      })
      .then((result) => {
        if (active) setOrders(result);
      })
      .catch(() => {
        if (active) setLoadError(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const normalizedQuery = query.trim().toLocaleLowerCase("id-ID");
  const visibleOrders = orders.filter((order) => {
    const matchesTab = eventMatchesTab(order, activeTab);
    const searchableText = [
      order.eventName,
      order.eventType,
      order.location,
      order.packageName,
      order.vendorProfile.businessName,
    ].join(" ").toLocaleLowerCase("id-ID");
    return matchesTab && searchableText.includes(normalizedQuery);
  });

  return (
    <section>
      <header className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-[24px] font-bold leading-tight tracking-[-0.03em] min-[621px]:text-[28px]">Acara Saya</h1>
          <p className="mt-1 max-w-[550px] text-[12px] leading-relaxed text-[#687181]">
            Kelola seluruh rencana dan acara Anda dalam satu tempat.
          </p>
        </div>
        <button
          type="button"
          aria-label={searchOpen ? "Tutup pencarian" : "Cari acara"}
          onClick={() => setSearchOpen((open) => !open)}
          className="grid size-9 shrink-0 place-items-center rounded-full border border-[#e3e7ed] bg-white text-[#4d5564] min-[621px]:hidden"
        >
          <Search size={16} aria-hidden="true" />
        </button>
        <Link
          href="/packages"
          className="hidden h-10 shrink-0 items-center gap-2 rounded-md bg-[#f7b83f] px-4 text-[12px] font-semibold text-[#101a31] transition-colors hover:bg-[#eca92d] min-[621px]:inline-flex"
        >
          <Plus size={15} aria-hidden="true" />
          Buat Acara Baru
        </Link>
      </header>

        {searchOpen && (
          <label className="mt-4 block min-[621px]:hidden">
            <span className="sr-only">Cari acara, paket, atau lokasi</span>
            <input
              autoFocus
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Cari acara, paket, atau lokasi"
              className="h-10 w-full rounded-md border border-[#dce2eb] bg-white px-3 text-[12px] outline-none focus:border-[#3268ed]"
            />
          </label>
        )}

        <div className="mt-6 overflow-x-auto border-b border-[#e2e6ed] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <div role="tablist" aria-label="Filter acara" className="flex min-w-max gap-5">
            {tabs.map((tab) => (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={activeTab === tab}
                onClick={() => setActiveTab(tab)}
                className={`relative min-h-10 whitespace-nowrap px-1 text-[11px] transition-colors ${
                  activeTab === tab
                    ? "font-semibold text-[#1458e7]"
                    : "text-[#606978] hover:text-[#101a31]"
                }`}
              >
                {tab}
                {activeTab === tab && <span className="absolute inset-x-0 bottom-0 h-0.5 bg-[#3268ed]" />}
              </button>
            ))}
          </div>
        </div>

        <section aria-label="Daftar acara" className="mt-5">
          {loading && (
            <p role="status" className="rounded-lg border border-[#e7eaf0] bg-white p-5 text-[12px] text-[#687181]">
              Memuat acara...
            </p>
          )}
          {!loading && loadError && (
            <div role="alert" className="rounded-lg border border-[#e7eaf0] bg-white px-5 py-8 text-center">
              <p className="text-[14px] font-semibold">Acara belum dapat dimuat.</p>
              <p className="mt-1 text-[12px] text-[#687181]">Periksa koneksi Anda, lalu muat ulang halaman.</p>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="mt-4 rounded-md bg-[#101a31] px-4 py-2 text-[11px] font-semibold text-white"
              >
                Muat ulang
              </button>
            </div>
          )}
          {!loading && !loadError && visibleOrders.length === 0 && (
            <div className="flex min-h-[340px] flex-col items-center justify-center px-4 text-center min-[621px]:min-h-[420px]">
              <span className="grid size-14 place-items-center rounded-full bg-[#f0f2f5] text-[#7b8390]">
                <CalendarDays size={23} aria-hidden="true" />
              </span>
              <h2 className="mt-5 text-[17px] font-semibold">Belum ada acara.</h2>
              <p className="mt-2 max-w-[280px] text-[12px] leading-relaxed text-[#687181]">
                Mulai rencanakan acara pertama Anda bersama EOHub.
              </p>
              <Link
                href="/packages"
                className="mt-5 inline-flex h-10 items-center rounded-md bg-[#07142f] px-5 text-[11px] font-semibold text-white shadow-sm hover:bg-[#17284c]"
              >
                Rencanakan Acara
              </Link>
            </div>
          )}
          {!loading && !loadError && visibleOrders.length > 0 && (
            <div className="grid gap-4 min-[1100px]:grid-cols-2">
              {visibleOrders.map((order) => (
                <article key={order.id} className="rounded-lg border border-[#e9edf2] bg-white p-4 shadow-[0_3px_14px_rgba(16,26,49,0.04)] min-[621px]:p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <h2 className="min-w-0 text-[14px] font-semibold leading-snug">{order.eventName}</h2>
                    <span className={`shrink-0 rounded-full px-2.5 py-1 text-[9px] font-medium ${statusStyle(order.status)}`}>
                      {statusLabel(order.status)}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-[#687181]">{order.packageName} · {order.vendorProfile.businessName}</p>
                  <div className="mt-4 grid grid-cols-2 gap-x-3 gap-y-3 text-[10px] text-[#566071]">
                    <span className="flex min-w-0 items-center gap-2"><CalendarDays size={13} className="shrink-0" aria-hidden="true" /><span className="truncate">{formatEventDate(order.eventDate)}</span></span>
                    <span className="flex min-w-0 items-center gap-2"><MapPin size={13} className="shrink-0" aria-hidden="true" /><span className="truncate">{order.location}</span></span>
                    <span className="flex min-w-0 items-center gap-2"><UsersRound size={13} className="shrink-0" aria-hidden="true" /><span>{order.guestCount.toLocaleString("id-ID")} tamu</span></span>
                    <span className="flex min-w-0 items-center gap-2"><WalletCards size={13} className="shrink-0" aria-hidden="true" /><span className="truncate">{formatCurrency(order.packagePrice)}</span></span>
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-2 border-t border-[#edf0f4] pt-4">
                    <Link
                      href={`/dashboard/acara/${encodeURIComponent(order.id)}`}
                      className="inline-flex h-9 items-center justify-center rounded-md border border-[#aeb5c0] px-2 text-center text-[10px] font-semibold text-[#101a31] hover:bg-[#f6f8fb]"
                    >
                      Lihat Detail
                    </Link>
                    <Link
                      href={order.status === "ACCEPTED"
                        ? `/dashboard/pembayaran/${encodeURIComponent(order.id)}`
                        : `/dashboard/pesan?orderId=${encodeURIComponent(order.id)}`}
                      className="inline-flex h-9 items-center justify-center rounded-md bg-[#101a31] px-2 text-center text-[10px] font-semibold text-white hover:bg-[#24375d]"
                    >
                      {order.status === "ACCEPTED" ? "Pembayaran" : "Hubungi Vendor"}
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
    </section>
  );
}