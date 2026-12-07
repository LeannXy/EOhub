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
        className="flex min-h-[42px] items-center gap-[10px] text-[13px] font-semibold text-navy"
        onClick={() => setIsOpen((open) => !open)}
      >
        Menu
        {isOpen ? (
          <X size={22} strokeWidth={2} aria-hidden="true" />
        ) : (
          <Menu size={22} strokeWidth={2} aria-hidden="true" />
        )}
      </button>
      <div
        className="absolute right-0 top-[calc(100%+13px)] w-[min(320px,calc(100vw-32px))] rounded-[14px] bg-white p-4 shadow-[0_18px_35px_rgb(0_10_36_/_14%)]"
        id="mobile-menu"
        hidden={!isOpen}
      >
        <nav className="grid gap-0" aria-label="Navigasi seluler">
          {items.map((item) => {
            const isActive = navigationPath(item.href) === activeHref;
            return (
              <Link
                aria-current={isActive ? "page" : undefined}
                className={`relative flex min-h-[42px] items-center px-2 text-[13px] font-medium text-[#565d69] hover:text-electric ${isActive ? "text-electric after:absolute after:bottom-[5px] after:left-2 after:h-0.5 after:w-7 after:bg-electric" : ""}`}
                href={item.href}
                key={item.label}
                onClick={closeMenu}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="mt-3 grid gap-[13px] text-[13px] font-semibold text-navy">
          <Link href={accountLink.href} onClick={closeMenu}>
            {accountLink.label}
          </Link>
          <Link
            href="/packages"
            className="inline-flex min-h-[46px] items-center justify-center rounded-[10px] bg-navy px-[22px] text-[13px] font-semibold text-white"
            onClick={closeMenu}
          >
            Rencanakan Acara
          </Link>
        </div>
      </div>
    </div>
  );
}
