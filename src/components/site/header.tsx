"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Heart } from "lucide-react";
import { ActionLink, Container } from "./ui";
import {
  navigation,
  navigationPath,
  type NavigationItem,
} from "./data";
import MobileNavigation from "./mobile-navigation";
import {
  CLIENT_ROLES,
  getInitials,
  ROLE_DEFAULT_REDIRECT,
  type AuthUser,
} from "@/types/auth";
import { useSavedPackages } from "@/components/saved-packages/use-saved-packages";

type AuthResponse = {
  ok: boolean;
  user?: AuthUser;
};

export default function Header({
  activeHref,
  accountLink,
}: {
  activeHref: string;
  accountLink: { href: string; label: string };
}) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const { favorites } = useSavedPackages(
    authChecked && user && CLIENT_ROLES.includes(user.role as (typeof CLIENT_ROLES)[number]) ? user.id : null,
  );

  useEffect(() => {
    let active = true;

    async function loadUser() {
      try {
        const response = await fetch("/api/auth/me", { cache: "no-store" });
        const result = (await response.json()) as AuthResponse;
        if (active) setUser(response.ok && result.ok ? result.user ?? null : null);
      } catch {
        if (active) setUser(null);
      } finally {
        if (active) setAuthChecked(true);
      }
    }

    function handleUserUpdated(event: Event) {
      const updatedUser = (event as CustomEvent<AuthUser>).detail;
      if (updatedUser) setUser(updatedUser);
    }

    void loadUser();
    window.addEventListener("eohub:user-updated", handleUserUpdated);
    return () => {
      active = false;
      window.removeEventListener("eohub:user-updated", handleUserUpdated);
    };
  }, []);

  const accountAction = authChecked ? (
    user ? (
      <Link
        href={ROLE_DEFAULT_REDIRECT[user.role]}
        aria-label={`Dashboard ${user.username}`}
        title="Buka dashboard"
        className="inline-flex h-9 items-center gap-2 rounded-[0.2] border border-[#d7deea] bg-white py-1 pl-1 pr-3 text-[11px] font-semibold text-navy transition-colors hover:border-electric hover:text-electric"
      >
        <span className="grid size-7 place-items-center rounded-[0.2] bg-[#eaf0ff] text-[10px] font-bold text-electric">
          {getInitials(user.username, "EO")}
        </span>
        <span>Dashboard</span>
      </Link>
    ) : (
      <>
        <Link
          className="inline-flex min-h-10 items-center justify-center px-3 text-[12px] font-semibold text-[#4b5360] transition-colors hover:text-electric"
          href={accountLink.href}
        >
          {accountLink.label}
        </Link>
        <ActionLink href="/register" variant="dark" compact quiet square>
          Daftar
        </ActionLink>
      </>
    )
  ) : (
    <span aria-hidden="true" className="size-9" />
  );

  return (
    <header className="sticky top-0 z-20 h-16 border-b border-navy/5 bg-canvas min-[901px]:h-[68px] min-[901px]:bg-canvas/90 min-[901px]:backdrop-blur-xl">
      <Container className="relative flex h-full items-center justify-between gap-4 min-[901px]:gap-6">
        <Link
          className="shrink-0 text-2xl font-bold tracking-[-1.2px] text-navy"
          href="/#hero"
          aria-label="EOHub, beranda"
        >
          EO<span className="text-electric">Hub</span>
        </Link>

        <nav
          className="hidden h-full items-center gap-[clamp(16px,2vw,30px)] min-[901px]:flex"
          aria-label="Navigasi utama"
        >
          {navigation.map((item: NavigationItem) => {
            const isActive = navigationPath(item.href) === activeHref;
            return (
              <Link
                aria-current={isActive ? "page" : undefined}
                className={`inline-flex h-full items-center text-[12px] font-medium text-[#565d69] transition-colors hover:text-electric ${isActive ? "text-electric" : ""}`}
                href={item.href}
                key={item.label}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden shrink-0 items-center gap-2 min-[901px]:flex min-[1051px]:gap-3">
          {authChecked && user && CLIENT_ROLES.includes(user.role as (typeof CLIENT_ROLES)[number]) && (
            <>
              <Link
                href="/favorites"
                aria-label={`Favorit${favorites.length ? `, ${favorites.length} paket` : ""}`}
                title="Favorit"
                className="relative grid size-9 place-items-center rounded-full border border-[#d7deea] bg-white text-navy transition-colors hover:border-electric hover:text-electric"
              >
                <Heart size={16} aria-hidden="true" />
                <span className="sr-only">Favorit</span>
                {favorites.length > 0 && (
                  <span className="absolute -right-1 -top-1 grid min-h-4 min-w-4 place-items-center rounded-full bg-electric px-1 text-[8px] font-bold text-white">
                    {favorites.length}
                  </span>
                )}
              </Link>
            </>
          )}
          {accountAction}
        </div>

        <MobileNavigation
          items={navigation}
          activeHref={activeHref}
          accountLink={accountLink}
          user={authChecked ? user : null}
          authChecked={authChecked}
          favoriteCount={favorites.length}
        />
      </Container>
    </header>
  );
}
