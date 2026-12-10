"use client";

import Link from "next/link";
import {
  Bell,
  CalendarDays,
  Layers,
  LayoutDashboard,
  LifeBuoy,
  Menu,
  MessageSquare,
  Package,
  Plus,
  Search,
  Settings,
  Star,
  Users,
  WalletCards,
  X,
  Handshake,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import { plusJakartaSans } from "@/components/site/fonts";
import { getInitials, type AuthUserWithProfile } from "@/types/auth";
import VendorSection from "./vendor-section";
import {
  vendorSections,
  type VendorSectionId,
} from "./vendor-sections";

type VendorSectionType = "ringkasan" | VendorSectionId | "partners";

const navItems = [
  { id: "ringkasan", label: "Ringkasan", icon: LayoutDashboard, href: "/vendor/dashboard" },
  { id: "pesanan", label: "Pesanan", icon: Package, href: "/vendor/dashboard/pesanan" },
  { id: "layanan", label: "Layanan & Paket", icon: Layers, href: "/vendor/dashboard/layanan" },
  { id: "kalender", label: "Kalender", icon: CalendarDays, href: "/vendor/dashboard/kalender" },
  { id: "pelanggan", label: "Pelanggan & Pesan", icon: Users, href: "/vendor/dashboard/pelanggan" },
  { id: "keuangan", label: "Keuangan", icon: WalletCards, href: "/vendor/dashboard/keuangan" },
  { id: "ulasan", label: "Ulasan", icon: Star, href: "/vendor/dashboard/ulasan" },
  { id: "profil", label: "Profil & Pengaturan", icon: Settings, href: "/vendor/dashboard/profil" },
  { id: "partners", label: "Partner", icon: Handshake, href: "/vendor/dashboard/partner" },
] as const;

const navLinkBase =
  "flex h-10 items-center gap-3 rounded-[10px] px-3 text-[13px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric/40";

export default function VendorDashboard({
  activeSection,
  user,
  children,
}: {
  activeSection: VendorSectionType;
  user?: AuthUserWithProfile;
  children?: ReactNode;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [globalQuery, setGlobalQuery] = useState("");
  const [currentUser, setCurrentUser] = useState(user);

  const sidebar = (
    <div className="flex h-full flex-col">
      <Link
        href="/"
        className="flex h-16 shrink-0 items-center gap-3 px-2"
        aria-label="EOHub, beranda"
      >
        <span className="grid size-9 place-items-center rounded-[10px] bg-navy text-[12px] font-bold text-white">
          EO
        </span>
        <span className="leading-tight">
          <strong className="block text-[17px] font-bold tracking-[-.03em] text-navy">EOHub</strong>
          <small className="block text-[11px] text-muted">Vendor Console</small>
        </span>
      </Link>

      <Link
        href="/vendor/dashboard/layanan"
        className="mt-2 inline-flex h-10 w-full items-center justify-center gap-2 rounded-[10px] bg-navy px-4 text-[13px] font-semibold text-white transition duration-200 hover:bg-[#1a253e] hover:shadow-[0_8px_20px_rgb(0_10_36_/_18%)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric/50 focus-visible:ring-offset-2 active:scale-[.99]"
      >
        <Plus size={17} strokeWidth={2.2} aria-hidden="true" />
        Tambah Layanan
      </Link>

      <nav
        className="mt-6 grid flex-1 content-start gap-1 overflow-y-auto"
        aria-label="Menu dashboard vendor"
      >
        {navItems.map(({ id, label, icon: Icon, href }) => {
          const active = id === activeSection;

          return (
            <Link
              key={id}
              href={href}
              onClick={() => setMenuOpen(false)}
              aria-current={active ? "page" : undefined}
              className={`${navLinkBase} ${
                active
                  ? "bg-[#edf3ff] font-semibold text-navy"
                  : "font-medium text-[#657080] hover:bg-canvas hover:text-navy"
              }`}
            >
              <Icon
                size={18}
                strokeWidth={active ? 2.2 : 1.8}
                aria-hidden="true"
                className={`shrink-0 ${active ? "text-electric" : ""}`}
              />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-4">
        <Link
          href="/vendor/dashboard/pelanggan"
          className={`${navLinkBase} font-medium text-muted hover:bg-canvas hover:text-navy`}
        >
          <LifeBuoy size={18} strokeWidth={1.8} aria-hidden="true" className="shrink-0" />
          Pusat Bantuan
        </Link>
      </div>
    </div>
  );

  const title =
    activeSection === "ringkasan"
      ? "Ringkasan Bisnis"
      : activeSection === "kalender"
        ? ""
        : activeSection === "partners"
          ? "Partner"
          : vendorSections[activeSection].title;

  return (
    <main className={`${plusJakartaSans.variable} min-h-screen bg-canvas font-eohub text-navy`}>
      <aside className="fixed bottom-0 left-0 top-0 z-30 hidden w-[240px] border-r border-line bg-white px-4 pb-4 min-[901px]:block">
        {sidebar}
      </aside>

      {menuOpen && (
        <div
          className="fixed inset-0 z-50 bg-navy/35 min-[901px]:hidden"
          onClick={() => setMenuOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Menu vendor"
            onClick={(event) => event.stopPropagation()}
            className="relative h-full w-[280px] max-w-[85vw] bg-white px-4 pb-4 shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              className="absolute right-3 top-3.5 grid size-9 place-items-center rounded-full text-muted transition-colors hover:bg-canvas hover:text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric/40"
              aria-label="Tutup menu"
            >
              <X size={18} />
            </button>
            {sidebar}
          </div>
        </div>
      )}

      <div className="min-[901px]:ml-[240px]">
        <header className="sticky top-0 z-20 flex h-16 items-center border-b border-line bg-white px-4 min-[621px]:px-7">
          <button type="button" onClick={() => setMenuOpen(true)} className="mr-3 grid size-10 place-items-center rounded-[9px] border border-line min-[901px]:hidden" aria-label="Buka menu vendor">
            <Menu size={19} />
          </button>
          {title && <h1 className="text-[15px] font-semibold">{title}</h1>}
          <div className="ml-auto flex items-center gap-2">
            <label className="relative hidden min-[621px]:block">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
              <input
                value={globalQuery}
                onChange={(event) => setGlobalQuery(event.target.value)}
                aria-label="Cari vendor"
                placeholder="Cari pesanan, layanan..."
                className="h-9 w-[210px] rounded-[9px] border border-line bg-canvas pl-9 pr-3 text-[10px] outline-none focus:border-electric"
              />
            </label>
            <Link href="/vendor/dashboard/pelanggan" className="grid size-9 place-items-center rounded-full text-muted hover:bg-canvas" aria-label="Pesan">
              <MessageSquare size={16} />
            </Link>
            <Link href="/vendor/dashboard/pesanan" className="relative grid size-9 place-items-center rounded-full text-muted hover:bg-canvas" aria-label="Notifikasi">
              <Bell size={16} />
              <span className="absolute right-2 top-2 size-1.5 rounded-full bg-gold" />
            </Link>
            <Link href="/vendor/dashboard/profil" className="grid size-9 place-items-center rounded-full bg-navy text-[9px] font-bold text-white" aria-label="Profil vendor">
              {getInitials(
                currentUser?.businessProfile?.businessName || currentUser?.username || "",
                "VN"
              )}
            </Link>
          </div>
        </header>

        <div className="mx-auto max-w-[1120px] px-4 py-5 min-[621px]:px-7 min-[621px]:py-7">
          {children ?? (
            <VendorSection
              activeSection={activeSection as VendorSectionId | "ringkasan"}
              globalQuery={globalQuery}
              user={currentUser}
              onUserUpdated={setCurrentUser}
            />
          )}
        </div>
      </div>
    </main>
  );
}