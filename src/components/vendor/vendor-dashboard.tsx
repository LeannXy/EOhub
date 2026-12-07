"use client";

import Link from "next/link";
import {
  Bell,
  CalendarDays,
  Headphones,
  LayoutDashboard,
  Menu,
  MessageSquare,
  Package,
  Search,
  Settings,
  Star,
  Users,
  WalletCards,
  X,
} from "lucide-react";
import { useState } from "react";
import { plusJakartaSans } from "@/components/site/fonts";
import { getInitials, type AuthUserWithProfile } from "@/types/auth";
import VendorSection from "./vendor-section";
import {
  vendorSections,
  type VendorSectionId,
} from "./vendor-sections";

type VendorSectionType = "ringkasan" | VendorSectionId;

const navItems = [
  { id: "ringkasan", label: "Ringkasan", icon: LayoutDashboard, href: "/vendor/dashboard" },
  { id: "pesanan", label: "Pesanan", icon: Package, href: "/vendor/dashboard/pesanan" },
  { id: "layanan", label: "Layanan & Paket", icon: Star, href: "/vendor/dashboard/layanan" },
  { id: "kalender", label: "Kalender", icon: CalendarDays, href: "/vendor/dashboard/kalender" },
  { id: "pelanggan", label: "Pelanggan & Pesan", icon: MessageSquare, href: "/vendor/dashboard/pelanggan" },
  { id: "keuangan", label: "Keuangan", icon: WalletCards, href: "/vendor/dashboard/keuangan" },
  { id: "ulasan", label: "Ulasan", icon: Users, href: "/vendor/dashboard/ulasan" },
  { id: "profil", label: "Profil & Pengaturan", icon: Settings, href: "/vendor/dashboard/profil" },
] as const;

export default function VendorDashboard({
  activeSection,
  user,
}: {
  activeSection: VendorSectionType;
  user?: AuthUserWithProfile;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [globalQuery, setGlobalQuery] = useState("");
  const [currentUser, setCurrentUser] = useState(user);

  const sidebar = (
    <aside className="flex h-full flex-col">
      <Link href="/" className="flex items-center gap-3" aria-label="EOHub, beranda">
        <span className="grid size-10 place-items-center rounded-[11px] bg-navy text-[11px] font-bold text-white">
          EO
        </span>
        <span>
          <strong className="block text-[18px] tracking-[-.04em] text-navy">EOHub</strong>
          <small className="block text-[8px] text-muted">Vendor Console</small>
        </span>
      </Link>

      <Link
        href="/vendor/dashboard/layanan"
        className="mt-6 flex h-11 items-center justify-center gap-2 rounded-[10px] bg-navy text-[10px] font-semibold text-white"
      >
        <span className="text-[16px]">+</span>
        Tambah Layanan
      </Link>

      <nav className="mt-5 grid flex-1 content-start gap-1" aria-label="Menu dashboard vendor">
        {navItems.map(({ id, label, icon: Icon, href }) => (
          <Link
            key={id}
            href={href}
            onClick={() => setMenuOpen(false)}
            className={`flex h-11 items-center gap-3 rounded-[8px] px-3 text-[11px] font-semibold ${
              id === activeSection
                ? "border-r-2 border-electric bg-[#edf3ff] text-navy"
                : "text-[#657080] hover:bg-canvas hover:text-navy"
            }`}
          >
            <Icon size={17} aria-hidden="true" />
            {label}
          </Link>
        ))}
      </nav>

      <div className="mt-4 grid gap-1 border-t border-line pt-4">
        <Link href="/vendor/dashboard/pelanggan" className="flex h-10 items-center gap-3 rounded-[8px] px-3 text-[11px] text-muted hover:bg-canvas">
          <Headphones size={16} /> Pusat Bantuan
        </Link>
      </div>
    </aside>
  );

  const title =
    activeSection === "ringkasan"
      ? "Ringkasan Bisnis"
      : vendorSections[activeSection].title;

  return (
    <main className={`${plusJakartaSans.variable} min-h-screen bg-canvas font-eohub text-navy`}>
      <aside className="fixed bottom-0 left-0 top-0 z-30 hidden w-[224px] border-r border-line bg-white p-4 min-[901px]:block">
        {sidebar}
      </aside>

      {menuOpen && (
        <div className="fixed inset-0 z-50 bg-navy/35 min-[901px]:hidden">
          <aside className="h-full w-[280px] bg-white p-5 shadow-2xl">
            <div className="mb-4 flex justify-end">
              <button type="button" onClick={() => setMenuOpen(false)} className="grid size-9 place-items-center rounded-full bg-canvas" aria-label="Tutup menu">
                <X size={18} />
              </button>
            </div>
            {sidebar}
          </aside>
        </div>
      )}

      <div className="min-[901px]:ml-[224px]">
        <header className="sticky top-0 z-20 flex h-16 items-center border-b border-line bg-white px-4 min-[621px]:px-7">
          <button type="button" onClick={() => setMenuOpen(true)} className="mr-3 grid size-10 place-items-center rounded-[9px] border border-line min-[901px]:hidden" aria-label="Buka menu vendor">
            <Menu size={19} />
          </button>
          <h1 className="text-[15px] font-semibold">{title}</h1>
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
          <VendorSection
            activeSection={activeSection}
            globalQuery={globalQuery}
            user={currentUser}
            onUserUpdated={setCurrentUser}
          />
        </div>
      </div>
    </main>
  );
}
