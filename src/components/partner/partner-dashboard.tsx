"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  Building2,
  CalendarCheck2,
  LayoutDashboard,
  Menu,
  MessageSquare,
  PackageOpen,
  Settings,
  WalletCards,
  Users,
  X,
} from "lucide-react";
import type { ReactNode } from "react";
import { useState } from "react";
import { plusJakartaSans } from "@/components/site/fonts";
import { LogoutButton } from "@/components/auth/LogoutButton";
import { getInitials, type AuthUserWithProfile } from "@/types/auth";
import {
  initialPartnerRequests,
  initialPartnerTransactions,
} from "./partner-data";
import { PartnerStateContext } from "./partner-state";

const navigation = [
  { section: "overview", label: "Dashboard", href: "/partner/dashboard", icon: LayoutDashboard },
  { section: "permintaan", label: "Permintaan & Pesanan", href: "/partner/dashboard/permintaan", icon: PackageOpen },
  { section: "paket", label: "Paket & Penawaran", href: "/partner/dashboard/paket", icon: CalendarCheck2 },
  { section: "pelaksanaan", label: "Pelaksanaan Acara", href: "/partner/dashboard/pelaksanaan", icon: Users },
  { section: "keuangan", label: "Keuangan", href: "/partner/dashboard/keuangan", icon: WalletCards },
  { section: "komunikasi", label: "Pesan & Notifikasi", href: "/partner/dashboard/komunikasi", icon: MessageSquare },
  { section: "organisasi", label: "Organisasi", href: "/partner/dashboard/organisasi", icon: Building2 },
] as const;

const routeTitles: Record<string, string> = {
  "/partner/dashboard": "Dashboard Partner",
  "/partner/dashboard/permintaan": "Permintaan & Pesanan",
  "/partner/dashboard/paket": "Paket & Penawaran",
  "/partner/dashboard/pelaksanaan": "Pelaksanaan Acara",
  "/partner/dashboard/keuangan": "Keuangan",
  "/partner/dashboard/komunikasi": "Pesan & Notifikasi",
  "/partner/dashboard/organisasi": "Organisasi",
};

export default function PartnerDashboard({
  children,
  user,
}: {
  children: ReactNode;
  user?: AuthUserWithProfile;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [requests, setRequests] = useState(initialPartnerRequests);
  const [transactions, setTransactions] = useState(initialPartnerTransactions);
  const [account, setAccount] = useState(user);
  const pathname = usePathname();
  const title = routeTitles[pathname] ?? "Dashboard Partner";

  const sidebar = (
    <aside className="flex h-full flex-col">
      <Link href="/" className="flex items-center gap-3" aria-label="EOHub beranda">
        <span className="grid size-10 place-items-center rounded-[11px] bg-navy text-[11px] font-bold text-white">EO</span>
        <span>
          <strong className="block text-[18px] tracking-[-.04em] text-navy">EOHub</strong>
          <small className="block text-[8px] text-muted">Partner Workspace</small>
        </span>
      </Link>

      <Link
        href="/partner/dashboard/permintaan"
        onClick={() => setMenuOpen(false)}
        className="mt-6 flex h-11 items-center justify-center gap-2 rounded-[10px] bg-navy text-[10px] font-semibold text-white hover:bg-[#10244b]"
      >
        <span className="text-[16px]">+</span>
        Tinjau Permintaan
      </Link>

      <nav className="mt-5 grid flex-1 content-start gap-1" aria-label="Navigasi Partner">
        {navigation.map(({ section, label, href, icon: Icon }) => {
          const active =
            section === "overview"
              ? pathname === href
              : pathname === href || pathname.startsWith(`${href}/`);
          return (
            <Link
              key={section}
              href={href}
              onClick={() => setMenuOpen(false)}
              aria-current={active ? "page" : undefined}
              className={`flex min-h-11 items-center gap-3 rounded-[8px] px-3 text-[10px] font-semibold ${
                active
                  ? "border-r-2 border-electric bg-[#edf3ff] text-electric"
                  : "text-[#657080] hover:bg-canvas hover:text-navy"
              }`}
            >
              <Icon size={16} aria-hidden="true" />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-4 border-t border-line pt-4">
        <Link href="/partner/dashboard/organisasi" className="flex h-10 items-center gap-3 rounded-[8px] px-3 text-[10px] text-muted hover:bg-canvas">
          <Settings size={16} aria-hidden="true" />
          Preferensi
        </Link>
        <LogoutButton
          label="Keluar akun"
          className="flex h-10 w-full items-center gap-3 rounded-[8px] px-3 text-left text-[10px] font-medium text-[#963f3f] transition-colors hover:bg-[#fff0f0] disabled:cursor-wait disabled:opacity-60"
        />
      </div>
    </aside>
  );

  return (
    <main className={`${plusJakartaSans.variable} min-h-screen bg-canvas font-eohub text-navy`}>
      <aside className="fixed bottom-0 left-0 top-0 z-30 hidden w-[232px] border-r border-line bg-white p-4 min-[901px]:block">
        {sidebar}
      </aside>

      {menuOpen && (
        <div className="fixed inset-0 z-50 bg-navy/35 min-[901px]:hidden">
          <aside className="h-full w-[280px] bg-white p-5 shadow-2xl">
            <div className="mb-4 flex justify-end">
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                className="grid size-9 place-items-center rounded-full bg-canvas"
                aria-label="Tutup menu"
              >
                <X size={18} />
              </button>
            </div>
            {sidebar}
          </aside>
        </div>
      )}

      <div className="min-[901px]:ml-[232px]">
        <header className="sticky top-0 z-20 flex h-16 items-center border-b border-line bg-white px-4 min-[621px]:px-7">
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            className="mr-3 grid size-10 place-items-center rounded-[9px] border border-line min-[901px]:hidden"
            aria-label="Buka menu Partner"
          >
            <Menu size={19} />
          </button>
          <p className="text-[14px] font-semibold">{title}</p>
          <div className="ml-auto flex items-center gap-2">
            <Link
              href="/partner/dashboard/komunikasi"
              className="relative grid size-9 place-items-center rounded-full text-muted hover:bg-canvas"
              aria-label="Pesan dan notifikasi"
            >
              <Bell size={16} />
              <span className="absolute right-2 top-2 size-1.5 rounded-full bg-gold" />
            </Link>
            <Link
              href="/partner/dashboard/organisasi"
              className="grid size-9 place-items-center rounded-full bg-[#dce7ff] text-[9px] font-bold text-electric"
              aria-label="Organisasi"
            >
              {getInitials(
                account?.businessProfile?.businessName || account?.username || "",
                "PT"
              )}
            </Link>
          </div>
        </header>
        <PartnerStateContext.Provider
          value={{ requests, setRequests, transactions, setTransactions, account, setAccount }}
        >
          <div className="mx-auto max-w-[1180px] px-4 py-5 min-[621px]:px-7 min-[621px]:py-7">
            {children}
          </div>
        </PartnerStateContext.Provider>
      </div>
    </main>
  );
}
