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
  ClipboardCheck,
  FileText,
  LayoutDashboard,
  Menu,
  Search,
  Settings,
  ShoppingBag,
  ShieldCheck,
  Store,
  UsersRound,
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
  { label: "Customers", href: "/admin/customers", icon: UsersRound },
  {
    label: "Events",
    href: "/admin/events/gala-dinner-2024",
    icon: CalendarDays,
  },
  { label: "Partners & Catalog", href: "/admin/vendors", icon: Store },
  { label: "Finance", href: "/admin/transactions", icon: ShoppingBag },
  { label: "Operations", href: "/admin/verifications", icon: ClipboardCheck },
  ...(process.env.NODE_ENV !== "production"
    ? [{
        label: "Verifikasi Pembayaran (Demo)",
        href: "/admin/payment-verification",
        icon: ClipboardCheck,
      }]
    : []),
  { label: "Analytics", href: "/admin/analytics", icon: BarChart3 },
  { label: "User Roles", href: "/admin/user-roles", icon: ShieldCheck },
  { label: "Audit Log", href: "/admin/super/audit-logs", icon: FileText },
  { label: "Pengaturan", href: "/admin/settings", icon: Settings },
];

function Sidebar({
  onNavigate,
}: {
  onNavigate: () => void;
}) {
  const pathname = usePathname();

  return (
    <aside className="flex h-dvh w-64 flex-col overflow-hidden border-r border-line bg-white text-[#191c1e] shadow-[0_8px_28px_rgba(15,23,42,0.06)]">
      <Link
        href="/admin/dashboard"
        onClick={onNavigate}
        aria-label="EOHub Admin, kembali ke beranda"
        className="flex h-[76px] shrink-0 items-center gap-3 border-b border-line px-5"
      >
        <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-line bg-canvas text-xs font-extrabold tracking-tight text-navy">
          EO
        </span>
        <span className="min-w-0">
          <span className="block text-sm font-bold leading-5 text-[#191c1e]">EOHub Admin</span>
          <span className="mt-0.5 block text-[11px] text-muted">Enterprise Suite</span>
        </span>
      </Link>
      <nav
        aria-label="Navigasi admin"
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-5 [scrollbar-gutter:stable]"
      >
        <ul className="space-y-1.5">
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
                    className={`flex items-center gap-3 rounded-lg border-l-2 px-3.5 py-3 text-[13px] font-semibold transition-colors ${
                      active
                        ? "border-electric bg-[#f3f5f7] text-navy"
                        : "border-transparent text-[#45464d] hover:bg-canvas hover:text-navy"
                    }`}
                  >
                    <Icon
                      size={18}
                      aria-hidden="true"
                      className={active ? "text-electric" : "text-[#5d626c]"}
                    />
                    {label}
                    {badge && (
                      <span className="ml-auto rounded-full bg-[#f2f4f6] px-2 py-0.5 text-[10px] font-medium text-muted">
                        {badge}
                      </span>
                    )}
                  </Link>
                ) : (
                  <span
                    aria-disabled="true"
                    title="Menu ini belum tersedia"
                    className="flex cursor-not-allowed items-center gap-3 rounded-lg px-3.5 py-3 text-[13px] font-semibold text-[#898c93]"
                  >
                    <Icon size={18} aria-hidden="true" />
                    {label}
                    <span className="ml-auto text-[10px] font-medium uppercase tracking-wide text-[#898c93]">
                      Segera
                    </span>
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="mx-3 shrink-0 space-y-1 border-t border-line pt-3 pb-3">
        <span className="flex items-center gap-3 rounded-lg px-3.5 py-3 text-[13px] font-semibold text-[#5d626c]">
          <Headset size={19} aria-hidden="true" />
          Help Center
        </span>
        <LogoutButton
          label="Sign Out"
          className="flex w-full items-center gap-3 rounded-lg px-3.5 py-3 text-left text-[13px] font-semibold text-[#45464d] transition-colors hover:bg-canvas hover:text-navy disabled:cursor-wait disabled:opacity-60"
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
        <Suspense fallback={<div className="h-full w-64 bg-white" />}>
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
            className="absolute inset-0 bg-navy/35"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative h-full w-64">
            <button
              type="button"
              aria-label="Tutup navigasi"
              className="absolute right-3 top-4 z-10 rounded-lg p-2 text-[#45464d] hover:bg-canvas"
              onClick={() => setMobileMenuOpen(false)}
            >
              <X size={20} aria-hidden="true" />
            </button>
            <Suspense fallback={<div className="h-full w-64 bg-white" />}>
              <Sidebar onNavigate={() => setMobileMenuOpen(false)} />
            </Suspense>
          </div>
        </div>
      )}

      <div className="min-h-screen lg:ml-64">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-4 border-b border-line bg-white/95 px-4 backdrop-blur-xl md:px-7">
          <button
            type="button"
            aria-label="Buka navigasi"
            aria-expanded={mobileMenuOpen}
            className="rounded-lg p-2 text-[#45464d] hover:bg-canvas lg:hidden"
            onClick={() => setMobileMenuOpen(true)}
          >
            <Menu size={19} aria-hidden="true" />
          </button>
          <Link
            href="/"
            aria-label="EOHub Admin, kembali ke beranda"
            className="shrink-0 text-sm font-bold text-[#191c1e]"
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
              className="h-9 w-full rounded-lg border border-line bg-[#f7f9fb] pl-8 pr-3 text-xs text-[#45464d] outline-none placeholder:text-[#75777e]"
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
            <Link
              href="/admin/settings"
              aria-label="Pengaturan"
              title="Pengaturan"
              className="grid size-8 place-items-center rounded-lg text-[#45464d] hover:bg-canvas"
            >
              <Settings size={18} aria-hidden="true" />
            </Link>
            <span
              aria-label="Profil Administrator"
              className="ml-1 grid size-8 place-items-center rounded-full border border-line bg-canvas text-[10px] font-bold text-navy"
            >
              AD
            </span>
          </div>
        </header>
        <main className="mx-auto w-full max-w-360 px-4 py-6 md:px-7 lg:px-9">
          {children}
        </main>
      </div>
    </div>
  );
}
