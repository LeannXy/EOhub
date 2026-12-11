"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useState, type ReactNode } from "react";
import { LogoutButton } from "@/components/auth/LogoutButton";
import {
  BarChart3,
  Bell,
  CalendarDays,
  CircleHelp,
  Clock3,
  LayoutDashboard,
  Menu,
  PackageCheck,
  Search,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Store,
  UsersRound,
  WalletCards,
  X,
  Headset,
  type LucideIcon,
} from "lucide-react";

const navigation: {
  label: string;
  href?: string;
  exact?: boolean;
  icon: LucideIcon;
  badge?: string;
}[] = [
  { label: "Overview", href: "/admin/dashboard", exact: true, icon: LayoutDashboard },
  { label: "Verifikasi Vendor", href: "/admin/verifications", icon: ShieldCheck },
  { label: "Orders & Disputes", href: "/admin/transactions", icon: ShoppingBag },
  ...(process.env.NODE_ENV !== "production"
    ? [{ label: "Verifikasi Pembayaran (Demo)", href: "/admin/payment-verification", icon: ShieldCheck }]
    : []),
  { label: "Vendors & Partners", href: "/admin/vendors", icon: Store },
  { label: "Catalog", href: "/admin/vendors", icon: PackageCheck, badge: "Vendor" },
  { label: "Users", href: "/admin/customers", icon: UsersRound },
  {
    label: "Events",
    href: "/admin/events/gala-dinner-2024/package-builder",
    icon: CalendarDays,
  },
  { label: "Analytics", href: "/admin/analytics", icon: BarChart3 },
  { label: "Escrow & Payout", href: undefined, icon: WalletCards, badge: "Segera" },
  { label: "Audit Log", href: "/admin/super/audit-logs", icon: Clock3 },
  { label: "Pengaturan Sistem", href: undefined, icon: Settings, badge: "Segera" },
];

function Sidebar({
  onNavigate,
}: {
  onNavigate: () => void;
}) {
  const pathname = usePathname();

  return (
    <aside className="flex h-dvh w-64 flex-col overflow-hidden bg-[#0e1b35] text-white shadow-2xl">
      <Link
        href="/"
        onClick={onNavigate}
        aria-label="EOHub Admin, kembali ke beranda"
        className="flex h-16 shrink-0 flex-col justify-center border-b border-white/10 px-4"
      >
        <span className="text-sm font-bold">EOHub Admin</span>
        <span className="mt-1 text-[10px] text-[#9ba9c6]">
          Enterprise Suite
        </span>
      </Link>
      <nav aria-label="Navigasi admin" className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-6 [scrollbar-gutter:stable]">
        <ul className="space-y-1">
          {navigation.map(({ label, href, exact, icon: Icon, badge }) => {
            const active = href
              ? exact
                ? pathname === href
                : pathname.startsWith(href)
              : false;
            return (
              <li key={label}>
                {href ? (
                  <Link
                    href={href}
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
                    className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition-colors ${
                      active
                        ? "bg-[#346cef] text-white"
                        : "text-[#9ba9c6] hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    <Icon size={19} aria-hidden="true" />
                    {label}
                    {badge && (
                      <span className="ml-auto rounded-full bg-[#dbe1ff] px-2 py-0.5 text-[10px] font-medium text-[#003ea7]">
                        {badge}
                      </span>
                    )}
                  </Link>
                ) : (
                  <span
                    aria-disabled="true"
                    title="Menu ini belum tersedia"
                    className="flex cursor-not-allowed items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-[#7885a2]"
                  >
                    <Icon size={19} aria-hidden="true" />
                    {label}
                    <span className="ml-auto text-[10px] font-medium uppercase tracking-wide text-[#7885a2]">
                      Segera
                    </span>
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="mx-3 shrink-0 space-y-1 border-t border-white/10 pt-4 pb-3">
        <span className="flex items-center gap-3 px-4 py-3 text-sm font-semibold text-[#7885a2]">
          <Headset size={19} aria-hidden="true" />
          Bantuan
        </span>
        <LogoutButton
          label="Keluar"
          className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold text-[#9ba9c6] transition-colors hover:bg-white/10 hover:text-white disabled:cursor-wait disabled:opacity-60"
        />
      </div>
    </aside>
  );
}

export default function AdminShell({ children }: { children: ReactNode }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-canvas text-[#191c1e]">
      <div className="fixed inset-y-0 left-0 z-30 hidden w-64 lg:block">
        <Suspense fallback={<div className="h-full w-64 bg-[#0e1b35]" />}>
          <div className="h-full w-64">
            <Sidebar onNavigate={() => undefined} />
          </div>
        </Suspense>
      </div>

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Tutup menu"
            className="absolute inset-0 bg-navy/50"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative h-full w-64">
            <button
              type="button"
              aria-label="Tutup navigasi"
              className="absolute right-3 top-4 z-10 rounded-lg p-2 text-white hover:bg-white/10"
              onClick={() => setMobileMenuOpen(false)}
            >
              <X size={20} aria-hidden="true" />
            </button>
            <Suspense fallback={<div className="h-full w-64 bg-[#0e1b35]" />}>
              <Sidebar onNavigate={() => setMobileMenuOpen(false)} />
            </Suspense>
          </div>
        </div>
      )}

      <div className="min-h-screen lg:ml-64">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-4 border-b border-[#e6e8ea] bg-white/90 px-4 backdrop-blur-xl md:px-6">
          <button
            type="button"
            aria-label="Buka navigasi"
            aria-expanded={mobileMenuOpen}
            className="rounded-lg p-2 text-[#45464d] hover:bg-[#f2f4f6] lg:hidden"
            onClick={() => setMobileMenuOpen(true)}
          >
            <Menu size={19} aria-hidden="true" />
          </button>
          <Link
            href="/"
            aria-label="EOHub Admin, kembali ke beranda"
            className="shrink-0 text-sm font-semibold text-[#191c1e]"
          >
            EOHub Admin
          </Link>
          <label className="relative ml-6 hidden w-64 lg:block">
            <span className="sr-only">Pencarian admin belum tersedia</span>
            <Search
              size={15}
              aria-hidden="true"
              className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#75777e]"
            />
            <input
              type="search"
              placeholder="Search..."
              readOnly
              className="h-8 w-full rounded-lg border-0 bg-[#f2f4f6] pl-8 pr-3 text-xs text-[#45464d] outline-none placeholder:text-[#75777e]"
            />
          </label>
          <div className="ml-auto flex items-center gap-1.5">
            <button
              type="button"
              disabled
              aria-label="Notifikasi belum tersedia"
              title="Notifikasi belum tersedia"
              className="grid size-8 place-items-center rounded-lg text-[#45464d] disabled:cursor-not-allowed"
            >
              <Bell size={18} aria-hidden="true" />
            </button>
            <button
              type="button"
              disabled
              aria-label="Bantuan belum tersedia"
              title="Bantuan belum tersedia"
              className="grid size-8 place-items-center rounded-lg text-[#45464d] disabled:cursor-not-allowed"
            >
              <CircleHelp size={18} aria-hidden="true" />
            </button>
            <button
              type="button"
              disabled
              aria-label="Pengaturan belum tersedia"
              title="Pengaturan belum tersedia"
              className="grid size-8 place-items-center rounded-lg text-[#45464d] disabled:cursor-not-allowed"
            >
              <Settings size={18} aria-hidden="true" />
            </button>
            <span
              aria-label="Profil Administrator"
              className="ml-1 grid size-7 place-items-center rounded-full bg-[#dbe1ff] text-[10px] font-bold text-[#003ea7]"
            >
              AD
            </span>
          </div>
        </header>
        <main className="mx-auto w-full max-w-360 px-4 py-7 md:px-8 lg:px-10">
          {children}
        </main>
      </div>
    </div>
  );
}
