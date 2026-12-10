"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import {
  CircleHelp,
  ClipboardList,
  CreditCard,
  Heart,
  Home,
  Sparkles,
  Settings,
  Star,
  UserRound,
} from "lucide-react";
import { getInitials } from "@/types/auth";

const desktopNavigation = [
  { label: "Dashboard", href: "/dashboard", icon: Home },
  { label: "Pesanan Saya", href: "/dashboard/acara-saya", icon: ClipboardList },
  { label: "Pembayaran", href: "/dashboard/pembayaran", icon: CreditCard },
  { label: "Favorit", href: "/dashboard/favorit", icon: Heart },
  { label: "Rating & Ulasan", href: "/dashboard/ulasan", icon: Star },
  { label: "Pengaturan", href: "/dashboard/pengaturan", icon: Settings },
];

const mobileNavigation = [
  { label: "Beranda", href: "/dashboard", icon: Home },
  { label: "Acara Saya", href: "/dashboard/acara-saya", icon: ClipboardList },
  { label: "Bayar", href: "/dashboard/pembayaran", icon: CreditCard },
  { label: "Favorit", href: "/dashboard/favorit", icon: Heart },
  { label: "Ulasan", href: "/dashboard/ulasan", icon: Star },
  { label: "Profil", href: "/dashboard/profil", icon: UserRound },
];

export default function ClientDashboardShell({
  children,
  displayName,
}: {
  children: ReactNode;
  displayName: string;
}) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-[#f6f8fb] text-[#101a31]">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[220px] flex-col border-r border-[#e7eaf0] bg-white px-5 py-6 min-[900px]:flex">
        <Link href="/" className="text-[27px] font-bold leading-none tracking-[-0.04em] text-[#08152f]">
          EOHub
        </Link>
        <div className="mt-8 flex items-center gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#101a31] text-[10px] font-bold text-white">
            {getInitials(displayName, "CP")}
          </span>
          <span className="min-w-0">
            <strong className="block truncate text-[11px] font-semibold">{displayName}</strong>
            <small className="mt-0.5 block text-[9px] text-[#747d8e]">Client EOHub</small>
          </span>
        </div>

        <nav aria-label="Navigasi client" className="mt-9 grid gap-1">
          {desktopNavigation.map(({ label, href, icon: Icon }) => {
            const active = label === "Pesanan Saya" || label === "Pembayaran"
              ? pathname === href || pathname.startsWith(`${href}/`)
              : pathname === href;

            return (
              <Link
                key={label}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex h-10 items-center gap-3 rounded-md px-3 text-[12px] font-medium transition-colors ${
                  active
                    ? "bg-[#3268ed] text-white"
                    : "text-[#4d5564] hover:bg-[#f1f4f9] hover:text-[#101a31]"
                }`}
              >
                <Icon size={16} aria-hidden="true" />
                {label}
              </Link>
            );
          })}
        </nav>

        <Link
          href="/dashboard/premium"
          className="mt-4 flex h-10 items-center gap-3 rounded-md px-3 text-[12px] text-[#4d5564] hover:bg-[#f1f4f9]"
        >
          <Sparkles size={16} aria-hidden="true" />
          Dashboard premium
        </Link>

        <Link
          href="/how-it-works"
          className="mt-auto flex h-10 items-center gap-3 rounded-md px-3 text-[12px] text-[#4d5564] hover:bg-[#f1f4f9]"
        >
          <CircleHelp size={16} aria-hidden="true" />
          Bantuan
        </Link>
      </aside>

      <main className="min-h-screen px-4 pb-24 pt-5 min-[621px]:px-7 min-[621px]:pt-8 min-[900px]:ml-[220px] min-[900px]:px-8 min-[900px]:pb-10">
        <div className="mb-4 flex justify-end min-[900px]:hidden">
          <Link
            href="/dashboard/premium"
            className="inline-flex h-9 items-center gap-2 rounded-md border border-[#dce2eb] bg-white px-3 text-[10px] font-medium text-[#4d5564]"
          >
            <Sparkles size={14} aria-hidden="true" />
            Dashboard premium
          </Link>
        </div>
        {children}
      </main>

      <nav aria-label="Navigasi mobile" className="fixed inset-x-0 bottom-0 z-40 grid h-[62px] grid-cols-6 border-t border-[#e5e8ed] bg-white min-[900px]:hidden">
        {mobileNavigation.map(({ label, href, icon: Icon }) => {
          const active = pathname === href || (href !== "/dashboard" && pathname.startsWith(`${href}/`));
          return (
            <Link
              key={label}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`flex flex-col items-center justify-center gap-1 text-[9px] ${active ? "text-[#1458e7]" : "text-[#6c7481]"}`}
            >
              <Icon size={16} aria-hidden="true" />
              {label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}