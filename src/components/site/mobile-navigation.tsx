"use client";

import Link from "next/link";
import {
  CircleHelp,
  Heart,
  Home,
  Lightbulb,
  LogOut,
  PackageCheck,
  Store,
  type LucideIcon,
} from "lucide-react";
import { useState } from "react";
import { logoutAndRedirect } from "@/components/auth/logout";
import {
  CLIENT_ROLES,
  getInitials,
  ROLE_DEFAULT_REDIRECT,
  type AuthUser,
} from "@/types/auth";
import { navigationPath, type NavigationItem } from "./data";

const navigationIcons: Record<
  NavigationItem["label"],
  { icon: LucideIcon; label: string }
> = {
  Beranda: { icon: Home, label: "Beranda" },
  "Cara Kerja": { icon: CircleHelp, label: "Cara kerja" },
  "Paket & Layanan": { icon: PackageCheck, label: "Paket" },
  Inspirasi: { icon: Lightbulb, label: "Inspirasi" },
  "Vendor & Partner": { icon: Store, label: "Vendor" },
};

export default function MobileNavigation({
  items,
  activeHref,
  accountLink,
  user,
  authChecked,
  favoriteCount,
}: {
  items: readonly NavigationItem[];
  activeHref: string;
  accountLink: { href: string; label: string };
  user: AuthUser | null;
  authChecked: boolean;
  favoriteCount: number;
}) {
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  async function handleLogout() {
    setLoggingOut(true);
    setLogoutError("");
    const loggedOut = await logoutAndRedirect();
    if (!loggedOut) {
      setLogoutError("Tidak dapat keluar. Coba lagi.");
      setLoggingOut(false);
    }
  }

  return (
    <div className="min-[901px]:hidden">
      <div className="relative ml-auto flex items-center justify-end gap-2">
        {authChecked && user ? (
          <>
            <Link
              href={ROLE_DEFAULT_REDIRECT[user.role]}
              aria-label={`Dashboard ${user.username}`}
              title="Buka dashboard"
              className="inline-flex h-9 items-center gap-2 rounded-full border border-[#d7deea] bg-white py-1 pl-1 pr-3 text-[11px] font-semibold text-navy"
            >
              <span className="grid size-7 place-items-center rounded-full bg-[#eaf0ff] text-[10px] font-bold text-electric">
                {getInitials(user.username, "EO")}
              </span>
              <span>Dashboard</span>
            </Link>
            {CLIENT_ROLES.includes(user.role as (typeof CLIENT_ROLES)[number]) && (
              <Link
                href="/favorites"
                aria-label={`Favorit${favoriteCount ? `, ${favoriteCount} paket` : ""}`}
                title="Favorit"
                className="relative grid size-9 place-items-center rounded-full border border-[#d7deea] bg-white text-navy"
              >
                <Heart size={16} aria-hidden="true" />
                {favoriteCount > 0 && (
                  <span className="absolute -right-1 -top-1 grid min-h-4 min-w-4 place-items-center rounded-full bg-electric px-1 text-[8px] font-bold text-white">
                    {favoriteCount}
                  </span>
                )}
              </Link>
            )}
            <button
              type="button"
              aria-label={loggingOut ? "Keluar..." : "Keluar"}
              title="Keluar"
              disabled={loggingOut}
              onClick={handleLogout}
              className="grid size-9 place-items-center rounded-full border border-[#d7deea] bg-white text-[#8b3030] disabled:opacity-60"
            >
              <LogOut size={16} aria-hidden="true" />
            </button>
          </>
        ) : authChecked ? (
          <>
            <Link
              className="inline-flex min-h-9 items-center justify-center px-2 text-[11px] font-semibold text-[#4b5360]"
              href={accountLink.href}
            >
              {accountLink.label}
            </Link>
            <Link
              href="/register"
              className="inline-flex h-9 items-center justify-center rounded-[4px] bg-navy px-3 text-[11px] font-semibold text-white"
            >
              Daftar
            </Link>
          </>
        ) : (
          <span aria-hidden="true" className="h-9 w-20" />
        )}
        {logoutError && (
          <p
            role="alert"
            className="absolute right-0 top-[calc(100%+6px)] z-50 whitespace-nowrap rounded-[4px] border border-[#efc9c9] bg-white px-3 py-2 text-[10px] text-[#a12b20] shadow-sm"
          >
            {logoutError}
          </p>
        )}
      </div>

      <nav
        aria-label="Navigasi utama mobile"
        className="fixed inset-x-0 bottom-0 z-40 grid h-[calc(64px+env(safe-area-inset-bottom))] grid-cols-5 border-t border-[#e1e5eb] bg-white/95 px-1 pt-1.5 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl"
      >
        {items.map((item) => {
          const isActive = navigationPath(item.href) === activeHref;
          const { icon: Icon, label } = navigationIcons[item.label];
          return (
            <Link
              aria-current={isActive ? "page" : undefined}
              className={`flex min-w-0 flex-col items-center justify-center gap-1 text-center text-[9px] leading-none transition-colors ${
                isActive
                  ? "font-semibold text-electric"
                  : "text-[#687181] hover:text-navy"
              }`}
              href={item.href}
              key={item.label}
            >
              <Icon size={19} strokeWidth={isActive ? 2.2 : 1.8} aria-hidden="true" />
              <span className="truncate">{label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
