"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { navigationPath, type NavigationItem } from "./data";

export default function MobileNavigation({
  items,
  activeHref,
  accountLink,
}: {
  items: readonly NavigationItem[];
  activeHref: string;
  accountLink: { href: string; label: string };
}) {
  const [isOpen, setIsOpen] = useState(false);

  function closeMenu() {
    setIsOpen(false);
  }

  return (
    <div className="relative ml-auto min-[901px]:hidden">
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
        className="absolute right-0 top-[calc(100%+10px)] w-[min(320px,calc(100vw-32px))] rounded-[12px] border border-line bg-white p-3"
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
        </nav>
        <div className="mt-3 grid gap-2 text-[12px] font-semibold text-navy">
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
        </div>
      </div>
    </div>
  );
}
