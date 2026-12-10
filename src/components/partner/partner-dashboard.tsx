"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  CalendarCheck2,
  CalendarDays,
  ClipboardList,
  CreditCard,
  FileText,
  FolderOpen,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Package,
  PackageOpen,
  Settings,
  ShoppingCart,
  Star,
  UserRound,
  X,
  Handshake,
} from "lucide-react";
import type { ReactNode } from "react";
import { useState } from "react";
import { logoutAndRedirect } from "@/components/auth/logout";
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
<<<<<<< HEAD
  { section: "orders", label: "Order Requests", href: "/partner/dashboard/permintaan", icon: ShoppingCart },
  { section: "quotes", label: "Quotation Requests", icon: FileText, disabled: true },
  { section: "events", label: "Confirmed Events", href: "/partner/dashboard/pelaksanaan", icon: CalendarCheck2 },
  { section: "calendar", label: "Calendar", icon: CalendarDays, disabled: true },
  { section: "services", label: "Services & Packages", href: "/partner/dashboard/paket", icon: Package },
  { section: "price-list", label: "Price List", icon: ClipboardList, disabled: true },
  { section: "portfolio", label: "Portfolio", icon: FolderOpen, disabled: true },
  { section: "payments", label: "Payments", href: "/partner/dashboard/keuangan", icon: CreditCard },
  { section: "reviews", label: "Reviews", icon: Star, disabled: true },
  { section: "documents", label: "Documents", icon: FileText, disabled: true },
  { section: "messages", label: "Messages", href: "/partner/dashboard/komunikasi", icon: MessageSquare },
] as const;

=======
  { section: "permintaan", label: "Permintaan & Pesanan", href: "/partner/dashboard/permintaan", icon: PackageOpen },
  { section: "paket", label: "Paket & Penawaran", href: "/partner/dashboard/paket", icon: CalendarCheck2 },
  { section: "pelaksanaan", label: "Pelaksanaan Acara", href: "/partner/dashboard/pelaksanaan", icon: Users },
  { section: "keuangan", label: "Keuangan", href: "/partner/dashboard/keuangan", icon: WalletCards },
  { section: "komunikasi", label: "Pesan & Notifikasi", href: "/partner/dashboard/komunikasi", icon: MessageSquare },
  { section: "organisasi", label: "Organisasi", href: "/partner/dashboard/organisasi", icon: Building2 },
  { section: "vendor", label: "Vendor", href: "/partner/dashboard/vendor", icon: Handshake },
] as const;

const routeTitles: Record<string, string> = {
  "/partner/dashboard": "Dashboard Partner",
  "/partner/dashboard/permintaan": "Permintaan & Pesanan",
  "/partner/dashboard/paket": "Paket & Penawaran",
  "/partner/dashboard/pelaksanaan": "Pelaksanaan Acara",
  "/partner/dashboard/keuangan": "Keuangan",
  "/partner/dashboard/komunikasi": "Pesan & Notifikasi",
  "/partner/dashboard/organisasi": "Organisasi",
  "/partner/dashboard/vendor": "Vendor",
};

>>>>>>> f356c5b95d0c72caff868235eca36efbc595fb0d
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
  const [loggingOut, setLoggingOut] = useState(false);
  const pathname = usePathname();

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await logoutAndRedirect();
    } finally {
      setLoggingOut(false);
    }
  }

  const sidebar = (
    <aside className="flex h-full flex-col">
      <Link href="/" className="flex items-center gap-3" aria-label="EOHub Executive, beranda">
        <span className="grid size-10 place-items-center rounded-full border border-white/30 bg-white/10 text-[11px] font-bold text-white">EO</span>
        <span>
          <strong className="block text-[16px] leading-tight tracking-[-.03em] text-white">EOHub<br />Executive</strong>
          <small className="mt-1 block text-[10px] text-[#8998b4]">Vendor Portal</small>
        </span>
      </Link>

      <Link
        href="/partner/dashboard/paket"
        onClick={() => setMenuOpen(false)}
        className="mt-6 flex h-10 items-center justify-center gap-2 rounded-[8px] bg-electric text-[11px] font-semibold text-white hover:bg-[#0648b4]"
      >
        <span className="text-[16px]">+</span>
        New Service
      </Link>

      <nav className="mt-5 grid flex-1 content-start gap-1 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" aria-label="Navigasi Partner">
        {navigation.map((item) => {
          const Icon = item.icon;
          if ("disabled" in item) {
            return (
              <span
                key={item.section}
                aria-disabled="true"
                title="Fitur belum tersedia"
                className="flex min-h-11 items-center gap-3 rounded-[8px] px-3 text-[11px] font-semibold text-[#65738d]"
              >
                <Icon size={17} aria-hidden="true" />
                {item.label}
              </span>
            );
          }

          const active =
            item.section === "overview"
              ? pathname === item.href
              : pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.section}
              href={item.href}
              onClick={() => setMenuOpen(false)}
              aria-current={active ? "page" : undefined}
              className={`flex min-h-11 items-center gap-3 rounded-[8px] px-3 text-[11px] font-semibold ${
                active
                  ? "bg-[#3267ed] text-white"
                  : "text-[#8998b4] hover:bg-white/10 hover:text-white"
              }`}
            >
              <Icon size={17} aria-hidden="true" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-2 border-t border-white/15 pt-2">
        <span
          aria-disabled="true"
          title="Fitur belum tersedia"
          className="flex min-h-10 items-center gap-3 rounded-[8px] px-3 text-[11px] text-[#65738d]"
        >
          <Settings size={17} aria-hidden="true" />
          Settings
        </span>
      </div>

      <div className="mt-2 border-t border-white/15 pt-2">
        <Link
          href="/partner/dashboard/organisasi"
          onClick={() => setMenuOpen(false)}
          aria-current={pathname.startsWith("/partner/dashboard/organisasi") ? "page" : undefined}
          className={`flex min-h-10 items-center gap-3 rounded-[8px] px-3 text-[11px] ${
            pathname.startsWith("/partner/dashboard/organisasi")
              ? "bg-[#3267ed] font-semibold text-white"
              : "text-[#8998b4] hover:bg-white/10 hover:text-white"
          }`}
        >
          <UserRound size={17} aria-hidden="true" />
          Profile
        </Link>
        <LogoutButton
          label="Keluar akun"
          className="flex h-10 w-full items-center gap-3 rounded-[8px] px-3 text-left text-[10px] font-medium text-[#963f3f] transition-colors hover:bg-[#fff0f0] disabled:cursor-wait disabled:opacity-60"
        />
      </div>

      <div className="mt-2 border-t border-white/15 pt-2">
        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="flex min-h-10 w-full items-center gap-3 rounded-[8px] px-3 text-left text-[11px] text-[#8998b4] hover:bg-white/10 hover:text-white disabled:opacity-50"
        >
          <LogOut size={17} aria-hidden="true" />
          {loggingOut ? "Logging out..." : "Log Out"}
        </button>
      </div>
    </aside>
  );

  return (
    <main className={`${plusJakartaSans.variable} min-h-screen bg-canvas font-eohub text-navy`}>
      <aside className="fixed bottom-0 left-0 top-0 z-30 hidden w-[256px] bg-[#101d37] p-4 min-[901px]:block">
        {sidebar}
      </aside>

      {menuOpen && (
        <div className="fixed inset-0 z-50 bg-navy/35 min-[901px]:hidden">
          <aside className="h-full w-[280px] bg-[#101d37] p-5 shadow-2xl">
            <div className="mb-4 flex justify-end">
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                className="grid size-9 place-items-center rounded-full bg-white/10 text-white"
                aria-label="Tutup menu"
              >
                <X size={18} />
              </button>
            </div>
            {sidebar}
          </aside>
        </div>
      )}

      <div className="min-[901px]:ml-[256px]">
        <header className="sticky top-0 z-20 flex h-16 items-center border-b border-line bg-white px-4 min-[621px]:px-7 min-[901px]:hidden">
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            className="mr-3 grid size-10 place-items-center rounded-[9px] border border-line min-[901px]:hidden"
            aria-label="Buka menu Partner"
          >
            <Menu size={19} />
          </button>
          <Link href="/" className="text-[18px] font-bold tracking-[-.04em]">EOHub</Link>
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
          <div className="mx-auto max-w-[1180px] px-4 py-5 pb-24 min-[621px]:px-7 min-[621px]:py-7 min-[621px]:pb-24 min-[901px]:pb-7">
            {children}
          </div>
        </PartnerStateContext.Provider>
      </div>

      <nav
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-white/10 bg-[#101d37] pb-[env(safe-area-inset-bottom)] min-[901px]:hidden"
        aria-label="Navigasi cepat Partner"
      >
        {[
          { section: "overview", label: "Dashboard", href: "/partner/dashboard", icon: LayoutDashboard },
          { section: "permintaan", label: "Pesanan", href: "/partner/dashboard/permintaan", icon: PackageOpen },
          { section: "pelaksanaan", label: "Jadwal", href: "/partner/dashboard/pelaksanaan", icon: CalendarCheck2 },
          { section: "komunikasi", label: "Pesan", href: "/partner/dashboard/komunikasi", icon: MessageSquare },
        ].map(({ section, label, href, icon: Icon }) => {
          const active =
            section === "overview"
              ? pathname === href
              : pathname === href || pathname.startsWith(`${href}/`);
          return (
            <Link
              key={section}
              href={href}
              className={`flex min-h-[58px] flex-col items-center justify-center gap-1 text-[8px] font-semibold ${
                active ? "text-white" : "text-[#8998b4]"
              }`}
              aria-current={active ? "page" : undefined}
            >
              <span className={`grid size-8 place-items-center rounded-full ${active ? "bg-[#3267ed]" : ""}`}>
                <Icon size={16} aria-hidden="true" />
              </span>
              {label}
            </Link>
          );
        })}
        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          className="flex min-h-[58px] flex-col items-center justify-center gap-1 text-[8px] font-semibold text-[#8998b4]"
          aria-label="Buka menu lainnya"
        >
          <span className="grid size-8 place-items-center">
            <Menu size={17} aria-hidden="true" />
          </span>
          Lainnya
        </button>
      </nav>
    </main>
  );
}
