"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  CalendarDays,
  Check,
  ChevronRight,
  CircleDollarSign,
  ClipboardCheck,
  Contact,
  FileText,
  Folder,
  LayoutDashboard,
  ListChecks,
  Menu,
  MessageSquare,
  MoreVertical,
  Search,
  Send,
  Settings,
  Sparkles,
  Users,
  WalletCards,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { LogoutButton } from "@/components/auth/LogoutButton";
import { getInitials, type AuthUserWithProfile } from "@/types/auth";

type ClientPackageOrder = {
  id: string;
  packageName: string;
  packagePrice: number;
  depositAmount: number;
  eventName: string;
  eventType: string;
  eventDate: string;
  location: string;
  guestCount: number;
  status: "PENDING" | "ACCEPTED" | "REJECTED";
  createdAt: string;
  vendorProfile: { businessName: string };
};

export type ClientDashboardSection =
  | "dashboard"
  | "acara-saya"
  | "rencana"
  | "proposal"
  | "timeline"
  | "persetujuan"
  | "undangan"
  | "tamu"
  | "pembayaran"
  | "dokumen"
  | "pesan"
  | "ai"
  | "profil"
  | "pengaturan";

const navigation = [
  { label: "Dashboard", section: "dashboard", icon: LayoutDashboard },
  { label: "Acara Saya", section: "acara-saya", icon: CalendarDays },
  { label: "Rencana Tersimpan", section: "rencana", icon: Folder },
  { label: "Proposal", section: "proposal", icon: FileText },
  { label: "Timeline", section: "timeline", icon: ListChecks },
  { label: "Persetujuan", section: "persetujuan", icon: ClipboardCheck },
  { label: "Undangan Digital", section: "undangan", icon: Send },
  { label: "Daftar Tamu", section: "tamu", icon: Users },
  { label: "Pembayaran", section: "pembayaran", icon: WalletCards },
  { label: "Dokumen", section: "dokumen", icon: Folder },
  { label: "Pesan", section: "pesan", icon: MessageSquare },
  { label: "EOHub AI", section: "ai", icon: Sparkles },
  { label: "Profil", section: "profil", icon: Contact },
  { label: "Pengaturan", section: "pengaturan", icon: Settings },
] as const;

const sectionTitles: Record<ClientDashboardSection, string> = {
  dashboard: "Dashboard",
  "acara-saya": "Acara Saya",
  rencana: "Rencana Tersimpan",
  proposal: "Proposal",
  timeline: "Timeline",
  persetujuan: "Persetujuan",
  undangan: "Undangan Digital",
  tamu: "Daftar Tamu",
  pembayaran: "Pembayaran",
  dokumen: "Dokumen",
  pesan: "Pesan",
  ai: "EOHub AI",
  profil: "Profil",
  pengaturan: "Pengaturan",
};

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);

function formatDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(`${value}T12:00:00`));
}

function orderStatus(status: ClientPackageOrder["status"]) {
  if (status === "ACCEPTED") return "Disetujui";
  if (status === "REJECTED") return "Ditolak";
  return "Menunggu";
}

function SectionLink({
  section,
  children,
  className,
  ariaLabel,
}: {
  section: ClientDashboardSection;
  children: ReactNode;
  className?: string;
  ariaLabel?: string;
}) {
  return (
    <Link
      href={section === "dashboard" ? "/dashboard" : `/dashboard/${section}`}
      className={className}
      aria-label={ariaLabel}
    >
      {children}
    </Link>
  );
}

function EmptyOrders() {
  return (
    <div className="mt-4 rounded-lg border border-dashed border-[#cfd5df] bg-white/70 px-4 py-8 text-center text-[12px] text-[#747d8e]">
      Belum ada pesanan acara di akun ini.
    </div>
  );
}

export default function ClientDashboard({
  user,
  activeSection = "dashboard",
}: {
  user: AuthUserWithProfile;
  activeSection?: ClientDashboardSection;
}) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [orders, setOrders] = useState<ClientPackageOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });

  useEffect(() => {
    if (activeSection !== "dashboard") return;

    let active = true;

    fetch("/api/package-orders")
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok || !result.ok) {
          throw new Error(result.error ?? "Gagal memuat data pesanan.");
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
  }, [activeSection]);

  const upcomingOrders = useMemo(() => {
    return orders
      .filter((order) => order.status !== "REJECTED" && order.eventDate >= today)
      .sort((a, b) => a.eventDate.localeCompare(b.eventDate));
  }, [orders, today]);
  const featuredOrder = upcomingOrders[0] ?? orders.find((order) => order.status !== "REJECTED") ?? null;
  const pendingOrders = orders.filter((order) => order.status === "PENDING");
  const activeOrders = orders.filter((order) => order.status !== "REJECTED");
  const timelineOrders = [...activeOrders].sort((a, b) => a.eventDate.localeCompare(b.eventDate));
  const approvedVendors = new Set(
    orders.filter((order) => order.status === "ACCEPTED").map((order) => order.vendorProfile.businessName),
  ).size;
  const totalPackageValue = activeOrders.reduce((total, order) => total + order.packagePrice, 0);
  const requestedDeposits = activeOrders.reduce((total, order) => total + order.depositAmount, 0);

  const sidebar = (
    <aside className="flex h-full flex-col bg-[#f7f8fa] px-3 py-4 text-[#202531]">
      <SectionLink section="dashboard" className="flex items-center gap-2 px-1.5">
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#101b36] text-[10px] font-bold text-white">E</span>
        <span>
          <strong className="block text-[13px] leading-tight">EOHub</strong>
          <small className="block text-[8px] text-[#697386]">Premium Planning</small>
        </span>
      </SectionLink>

      <nav aria-label="Menu dashboard" className="mt-5 grid min-h-0 flex-1 content-start gap-0.5 overflow-y-auto">
        {navigation.map(({ label, section, icon: Icon }) => {
          const href = section === "dashboard" ? "/dashboard" : `/dashboard/${section}`;
          const active = pathname === href || (section !== "dashboard" && pathname.startsWith(`${href}/`));
          return (
            <Link
              key={section}
              href={href}
              aria-current={active ? "page" : undefined}
              onClick={() => setMenuOpen(false)}
              className={`flex min-h-8 items-center gap-2.5 rounded-md px-2.5 text-[10px] font-medium transition-colors ${
                active ? "bg-[#eaf0ff] text-[#0757df]" : "text-[#353b47] hover:bg-white"
              }`}
            >
              <Icon size={13} strokeWidth={1.8} aria-hidden="true" />
              {label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );

  return (
    <div className="min-h-screen bg-[#f7f9fb] font-eohub text-[#111827]">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[178px] border-r border-[#e1e5eb] min-[720px]:block">
        {sidebar}
      </aside>

      {menuOpen && (
        <div className="fixed inset-0 z-50 bg-black/35 min-[720px]:hidden" onClick={() => setMenuOpen(false)}>
          <div className="h-full w-[250px] shadow-xl" onClick={(event) => event.stopPropagation()}>
            <div className="flex items-center justify-end bg-[#f7f8fa] px-3 pt-3">
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Tutup menu"
                className="grid size-8 place-items-center rounded-md hover:bg-white"
              >
                <X size={17} />
              </button>
            </div>
            {sidebar}
          </div>
        </div>
      )}

      <div className="min-[720px]:ml-[178px]">
        <header className="sticky top-0 z-20 flex min-h-[68px] items-center gap-3 border-b border-[#e1e5eb] bg-white px-4 min-[900px]:px-6">
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Buka menu dashboard"
            className="grid size-8 place-items-center rounded-md border border-[#e1e5eb] min-[720px]:hidden"
          >
            <Menu size={16} />
          </button>
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-[13px] font-semibold">{featuredOrder?.eventName ?? sectionTitles[activeSection]}</h1>
            <nav aria-label="Pintasan dashboard" className="mt-1 hidden gap-3 text-[8px] text-[#596273] min-[900px]:flex">
              <SectionLink section="timeline">Timeline</SectionLink>
              <SectionLink section="tamu">Guest List</SectionLink>
              <SectionLink section="pembayaran">Budget</SectionLink>
            </nav>
          </div>
          <label className="relative hidden min-[800px]:block">
            <Search size={12} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#7b8494]" aria-hidden="true" />
            <input
              aria-label="Cari di dashboard"
              placeholder="Search..."
              className="h-8 w-[150px] rounded-full border border-[#d9dee6] bg-[#f7f8fa] pl-8 pr-3 text-[9px] outline-none placeholder:text-[#7b8494] focus:border-[#9daac0]"
            />
          </label>
          <div className="flex shrink-0 items-center gap-2">
            <SectionLink
              section="ai"
              className="hidden h-8 items-center gap-1.5 rounded-md border border-[#cbd6ff] bg-[#edf1ff] px-2.5 text-[9px] font-medium text-[#10234b] min-[520px]:inline-flex"
            >
              <Sparkles size={12} /> Contact AI
            </SectionLink>
            <span aria-label="Notifikasi" title="Notifikasi" className="grid size-8 place-items-center rounded-md text-[#343b49]">
              <Bell size={15} strokeWidth={1.7} />
            </span>
            <SectionLink section="pengaturan" className="hidden size-8 place-items-center rounded-md hover:bg-[#f3f5f8] min-[520px]:grid" ariaLabel="Pengaturan">
              <Settings size={15} strokeWidth={1.7} />
            </SectionLink>
            <SectionLink
              section="profil"
              className="grid size-8 place-items-center rounded-full bg-[#101b36] text-[9px] font-semibold text-white"
              ariaLabel="Profil pengguna"
            >
              {getInitials(user.username, "CL")}
            </SectionLink>
          </div>
        </header>

        <main className="mx-auto min-h-[calc(100vh-68px)] max-w-[1180px] px-4 py-4 min-[900px]:px-6 min-[900px]:py-5">
          {activeSection === "dashboard" && (
            <>
              <section className="relative flex min-h-[150px] items-center justify-between gap-5 overflow-hidden rounded-[14px] bg-[#101d3a] px-5 py-5 text-white shadow-[0_12px_22px_-16px_rgba(15,23,42,.65)] min-[900px]:min-h-[153px] min-[900px]:px-6">
                <div className="min-w-0">
                  <p className="flex items-center gap-2 text-[8px] font-semibold uppercase tracking-[.08em] text-[#bdc9df]">
                    <span className="rounded-full bg-[#1c315e] px-2.5 py-1 text-[7px] text-white">{featuredOrder ? "Acara Mendatang" : "Dashboard Client"}</span>
                    {featuredOrder && <span>{featuredOrder.location}</span>}
                  </p>
                  <h2 className="mt-3 max-w-[520px] text-[24px] font-semibold leading-tight tracking-[-.03em] min-[900px]:text-[28px]">
                    {featuredOrder?.eventName ?? `Selamat datang, ${user.username}`}
                  </h2>
                  {featuredOrder ? (
                    <p className="mt-2 flex items-center gap-1.5 text-[10px] text-[#bdc9df]">
                      <CalendarDays size={12} /> {formatDate(featuredOrder.eventDate)}
                    </p>
                  ) : (
                    <p className="mt-2 text-[10px] text-[#bdc9df]">Ringkasan acara dan pesanan Anda.</p>
                  )}
                </div>
                {featuredOrder && (
                  <div className="hidden min-w-[155px] rounded-[11px] bg-[#dce3ee] px-4 py-3 text-[#253653] min-[620px]:block">
                    <p className="text-[7px] uppercase tracking-[.08em] text-[#8190aa]">Countdown</p>
                    {(() => {
                      const [eventYear, eventMonth, eventDay] = featuredOrder.eventDate.split("-").map(Number);
                      const [todayYear, todayMonth, todayDay] = today.split("-").map(Number);
                      const eventTimestamp = Date.UTC(eventYear, eventMonth - 1, eventDay);
                      const todayTimestamp = Date.UTC(todayYear, todayMonth - 1, todayDay);
                      const daysUntilEvent = Math.round((eventTimestamp - todayTimestamp) / 86_400_000);
                      return <p className="mt-0.5 text-[21px] font-semibold leading-none">{daysUntilEvent < 0 ? "Terlewat" : `H-${daysUntilEvent}`}</p>;
                    })()}
                    <p className="mt-2 truncate text-[7px] text-[#75839a]">Status: {orderStatus(featuredOrder.status)}</p>
                  </div>
                )}
              </section>

              <section className="mt-5">
                <h2 className="mb-2.5 text-[14px] font-semibold">Overview</h2>
                {loadError ? (
                  <div role="alert" className="rounded-lg border border-[#e1e5eb] bg-white px-4 py-5 text-[11px] text-[#8b3030]">
                    Data pesanan belum dapat dimuat. Muat ulang halaman untuk mencoba kembali.
                  </div>
                ) : (
                  <div className="grid gap-2.5 min-[560px]:grid-cols-2 min-[720px]:grid-cols-4">
                    {[
                      { title: "Total Budget", value: formatCurrency(totalPackageValue), note: `${activeOrders.length} pesanan aktif dari database`, icon: WalletCards },
                      { title: "Active Vendors", value: String(approvedVendors), note: `${orders.filter((order) => order.status === "ACCEPTED").length} pesanan disetujui`, icon: Users },
                      { title: "Waiting Approval", value: `${pendingOrders.length} Pesanan`, note: "Menunggu respons vendor", icon: ClipboardCheck, accent: true },
                      { title: "Estimasi DP", value: formatCurrency(requestedDeposits), note: "Nilai DP pada pesanan", icon: CircleDollarSign },
                    ].map(({ title, value, note, icon: Icon, accent }) => (
                      <article key={title} className={`relative min-h-[102px] rounded-[9px] border bg-white p-3 ${accent ? "border-[#f3bd46]" : "border-[#d9dee6]"}`}>
                        {accent && <span className="absolute inset-y-0 right-0 w-[3px] rounded-r-[9px] bg-[#f3bd46]" />}
                        <div className="grid size-7 place-items-center rounded-full bg-[#edf0f3] text-[#24324b]">
                          <Icon size={13} />
                        </div>
                        <p className="mt-2 text-[8px] text-[#758092]">{title}</p>
                        <p className="mt-0.5 truncate text-[14px] font-semibold leading-tight">{loading ? "Memuat…" : value}</p>
                        <p className="mt-1 truncate text-[7px] text-[#677286]">{note}</p>
                      </article>
                    ))}
                  </div>
                )}
              </section>

              <section className="mt-5 grid gap-4 min-[720px]:grid-cols-[minmax(0,1fr)_180px]">
                <article className="rounded-[13px] border border-[#d9dee6] bg-white p-4">
                  <div className="mb-4 flex items-center justify-between">
                    <h2 className="text-[13px] font-semibold">Preparation Timeline</h2>
                    <SectionLink section="timeline" className="text-[8px] font-medium text-[#0757df]">View Full Plan</SectionLink>
                  </div>
                  {loading ? (
                    <p className="py-5 text-[10px] text-[#758092]">Memuat pesanan…</p>
                  ) : orders.length === 0 ? (
                    <EmptyOrders />
                  ) : (
                    <div className="grid gap-2.5">
                      {timelineOrders.slice(0, 3).map((order) => (
                        <div key={order.id} className="relative rounded-[9px] border border-[#d9dee6] px-3 py-2.5">
                          <span className={`absolute -left-1.5 top-3 grid size-4 place-items-center rounded-full text-white ${order.status === "ACCEPTED" ? "bg-[#0757df]" : order.status === "PENDING" ? "bg-[#f0b63b]" : "bg-[#8d98a9]"}`}>
                            {order.status === "ACCEPTED" ? <Check size={9} /> : <span className="text-[8px]">•</span>}
                          </span>
                          <p className="text-[8px] text-[#758092]">{formatDate(order.eventDate)} · {orderStatus(order.status)}</p>
                          <h3 className="mt-1 text-[10px] font-semibold">{order.packageName}</h3>
                          <p className="mt-1 text-[8px] text-[#687386]">{order.vendorProfile.businessName} · {order.eventName}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </article>

                <div className="grid content-start gap-3">
                  <aside className="rounded-[12px] border border-[#f3bd46] bg-white p-3.5">
                    <h2 className="flex items-center gap-2 text-[12px] font-semibold">
                      <ClipboardCheck size={14} className="text-[#d99b18]" /> Need Attention
                    </h2>
                    {loading ? (
                      <p className="mt-3 text-[9px] text-[#758092]">Memuat status…</p>
                    ) : pendingOrders.length === 0 ? (
                      <p className="mt-3 text-[9px] leading-relaxed text-[#758092]">Tidak ada pesanan yang menunggu persetujuan.</p>
                    ) : (
                      pendingOrders.slice(0, 3).map((order) => (
                        <div key={order.id} className="mt-2 rounded-[7px] border border-[#d9dee6] px-2.5 py-2">
                          <p className="text-[9px] font-medium">{order.packageName}</p>
                          <p className="mt-0.5 text-[8px] text-[#758092]">{order.vendorProfile.businessName} · Menunggu respons</p>
                        </div>
                      ))
                    )}
                  </aside>

                  <aside className="rounded-[12px] bg-[#101d3a] p-3.5 text-white">
                    <div className="flex items-center gap-2.5">
                      <span className="grid size-8 place-items-center rounded-full bg-[#dce3ee] text-[#101d3a]">
                        <MessageSquare size={14} />
                      </span>
                      <div>
                        <p className="text-[9px] font-semibold">Pesan Vendor</p>
                        <p className="mt-0.5 text-[7px] text-[#bdc9df]">Percakapan terkait pesanan</p>
                      </div>
                    </div>
                    <p className="mt-3 text-[8px] leading-relaxed text-[#cbd4e4]">
                      Buka menu Acara Saya untuk melihat pesanan dan informasi vendor.
                    </p>
                    <SectionLink section="acara-saya" className="mt-3 flex h-7 items-center justify-center gap-1 rounded-md bg-[#0757df] text-[8px] font-medium">
                      Lihat Pesanan <ChevronRight size={11} />
                    </SectionLink>
                  </aside>
                </div>
              </section>

              <section className="mt-5 rounded-[13px] border border-[#d9dee6] bg-white p-4">
                <div className="mb-3 flex items-center justify-between">
                  <div>
                    <h2 className="text-[13px] font-semibold">Recent &amp; Upcoming Payments</h2>
                    <p className="mt-1 text-[8px] text-[#758092]">Ringkasan harga dan estimasi DP dari pesanan database; status pembayaran belum tersedia.</p>
                  </div>
                  <MoreVertical size={14} className="text-[#758092]" aria-hidden="true" />
                </div>
                {loading ? (
                  <p className="py-4 text-[10px] text-[#758092]">Memuat pesanan…</p>
                ) : orders.length === 0 ? (
                  <EmptyOrders />
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[520px] text-left text-[8px]">
                      <thead className="border-b border-[#d9dee6] text-[#667085]">
                        <tr>
                          <th className="pb-2.5 font-medium">Vendor / Paket</th>
                          <th className="pb-2.5 font-medium">Tanggal Acara</th>
                          <th className="pb-2.5 font-medium">Nilai Paket</th>
                          <th className="pb-2.5 font-medium">Estimasi DP</th>
                          <th className="pb-2.5 font-medium">Status Pesanan</th>
                        </tr>
                      </thead>
                      <tbody>
                        {orders.slice(0, 5).map((order) => (
                          <tr key={order.id} className="border-b border-[#edf0f3] last:border-0">
                            <td className="py-2.5">
                              <span className="flex items-center gap-2">
                                <WalletCards size={12} className="text-[#687386]" />
                                <span><strong className="block font-medium">{order.packageName}</strong><small className="mt-0.5 block text-[#758092]">{order.vendorProfile.businessName}</small></span>
                              </span>
                            </td>
                            <td className="py-2.5 text-[#687386]">{formatDate(order.eventDate)}</td>
                            <td className="py-2.5 font-medium">{formatCurrency(order.packagePrice)}</td>
                            <td className="py-2.5">{formatCurrency(order.depositAmount)}</td>
                            <td className="py-2.5"><span className="rounded-full bg-[#edf1f6] px-2 py-1 text-[7px]">{orderStatus(order.status)}</span></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            </>
          )}
          {activeSection === "pengaturan" && (
            <section aria-label="Pengaturan akun" className="mt-4">
              <LogoutButton
                label="Logout"
                className="inline-flex h-9 items-center gap-2 rounded-md bg-[#d92d20] px-4 text-[10px] font-medium text-white transition-colors hover:bg-[#b42318] disabled:cursor-not-allowed disabled:opacity-50"
              />
            </section>
          )}
        </main>
      </div>
    </div>
  );
}