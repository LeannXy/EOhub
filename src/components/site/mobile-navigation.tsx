"use client";

import { useState } from "react";
import Link from "next/link";
import { Heart, Menu, X } from "lucide-react";
import { navigationPath, type NavigationItem } from "./data";
import { logoutAndRedirect } from "@/components/auth/logout";
import {
  getInitials,
  ROLE_DEFAULT_REDIRECT,
  type AuthUser,
} from "@/types/auth";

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
  const [isOpen, setIsOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  function closeMenu() {
    setIsOpen(false);
  }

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
    <div className="relative ml-auto flex items-center gap-3 min-[901px]:hidden">
      {authChecked && user && (
        <Link
          href={ROLE_DEFAULT_REDIRECT[user.role]}
          aria-label={`Dashboard ${user.username}`}
          title="Buka dashboard"
          onClick={closeMenu}
          className="inline-flex h-9 items-center gap-2 rounded-[0.2] border border-[#d7deea] bg-white py-1 pl-1 pr-3 text-[11px] font-semibold text-navy"
        >
          <span className="grid size-7 place-items-center rounded-[0.2] bg-[#eaf0ff] text-[10px] font-bold text-electric">
            {getInitials(user.username, "EO")}
          </span>
          <span>Dashboard</span>
        </Link>
      )}
      <button
        type="button"
        aria-label={isOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
        aria-controls="mobile-menu"
        aria-expanded={isOpen}
        className="flex min-h-[38px] items-center gap-2 text-[12px] font-semibold text-navy"
        onClick={() => setIsOpen((open) => !open)}
      >
        Menu
        {isOpen ? (
          <X size={20} strokeWidth={2} aria-hidden="true" />
        ) : (
          <Menu size={20} strokeWidth={2} aria-hidden="true" />
        )}
      </button>
      <div
        className="absolute right-0 top-[calc(100%+10px)] w-[min(320px,calc(100vw-32px))] rounded-[12px] border border-line bg-white p-3 shadow-[0_12px_30px_rgb(0_10_36_/_10%)]"
        id="mobile-menu"
        hidden={!isOpen}
      >
        <nav className="grid gap-0" aria-label="Navigasi seluler">
          {items.map((item) => {
            const isActive = navigationPath(item.href) === activeHref;
            return (
              <Link
                aria-current={isActive ? "page" : undefined}
                className={`flex min-h-[40px] items-center px-2 text-[12px] font-medium text-[#565d69] hover:text-electric ${isActive ? "text-electric" : ""}`}
                href={item.href}
                key={item.label}
                onClick={closeMenu}
              >
                {item.label}
              </Link>
            );
          })}
          {user?.role === "USER" && (
            <>
              <Link
                href="/favorites"
                className="flex min-h-[40px] items-center gap-2 px-2 text-[12px] font-medium text-[#565d69] hover:text-electric"
                onClick={closeMenu}
              >
                <Heart size={15} aria-hidden="true" />
                Favorit
                {favoriteCount > 0 && (
                  <span className="ml-auto rounded-full bg-[#edf3ff] px-2 py-0.5 text-[9px] font-semibold text-electric">
                    {favoriteCount}
                  </span>
                )}
              </Link>
            </>
          )}
        </nav>
        <div className="mt-3 grid gap-2 border-t border-line pt-3 text-[12px] font-semibold text-navy">
          {user ? (
            <>
              <Link
                href={ROLE_DEFAULT_REDIRECT[user.role]}
                className="inline-flex min-h-10 items-center gap-2 rounded-[9px] px-2 hover:bg-canvas"
                onClick={closeMenu}
              >
                <span className="grid size-7 place-items-center rounded-full bg-[#eaf0ff] text-[9px] font-bold text-electric">
                  {getInitials(user.username, "EO")}
                </span>
                <span className="min-w-0">
                  <span className="block truncate">{user.username}</span>
                  <span className="block text-[10px] font-normal text-muted">Buka dashboard</span>
                </span>
              </Link>
              <button
                type="button"
                disabled={loggingOut}
                onClick={handleLogout}
                className="min-h-10 rounded-[9px] px-2 text-left text-[#8b3030] hover:bg-[#fff3f1] disabled:opacity-60"
              >
                {loggingOut ? "Keluar..." : "Keluar"}
              </button>
              {logoutError && <p role="alert" className="px-2 text-[10px] text-[#a12b20]">{logoutError}</p>}
            </>
          ) : authChecked ? (
            <>
              <Link
                href={accountLink.href}
                className="inline-flex min-h-10 items-center justify-center rounded-[9px] border border-[#cbd1db] px-4 transition-colors hover:text-electric"
                onClick={closeMenu}
              >
                {accountLink.label}
              </Link>
              <Link
                href="/register"
                className="inline-flex min-h-10 items-center justify-center rounded-none bg-navy px-4 text-[12px] font-semibold text-white transition-colors"
                onClick={closeMenu}
              >
                Daftar
              </Link>
            </>
          ) : (
            <span aria-hidden="true" className="h-10" />
          )}
        </div>
      </div>
    </div>
  );
}
