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
        className="inline-flex h-10 items-center gap-2 border border-[#d7deea] bg-white py-1 pl-1 pr-3 text-[11px] font-semibold text-navy transition-colors hover:border-electric hover:text-electric"
      >
        <span className="grid size-7 place-items-center bg-[#eaf0ff] text-[10px] font-bold text-electric">
          {getInitials(user.username, "EO")}
        </span>
        <span>Dashboard</span>
      </Link>
    ) : (
      <>
        <Link
          className="inline-flex min-h-10 items-center justify-center px-3 text-[13px] font-medium text-[#45464d] transition-colors hover:text-electric"
          href={accountLink.href}
        >
          {accountLink.label}
        </Link>
      </>
    )
  ) : (
    <span aria-hidden="true" className="size-9" />
  );

  return (
    <header className="sticky top-0 z-20 h-16 border-b border-navy/5 bg-canvas/95 min-[901px]:h-20 min-[901px]:backdrop-blur-md">
      <Container className="relative flex h-full items-center justify-between gap-4 min-[901px]:gap-6">
        <Link
          className="shrink-0 text-[28px] font-bold tracking-[-.06em] text-black min-[901px]:text-[36px] min-[1201px]:text-[42px]"
          href="/#hero"
          aria-label="EOHub, beranda"
        >
          EOHub
        </Link>

        <nav
          className="hidden h-full items-center gap-[clamp(10px,1.4vw,24px)] min-[901px]:flex"
          aria-label="Navigasi utama"
        >
          {navigation.map((item: NavigationItem) => {
            const isActive = navigationPath(item.href) === activeHref;
            return (
              <Link
                aria-current={isActive ? "page" : undefined}
                className={`inline-flex h-full items-center border-b-2 pt-0.5 text-[clamp(11px,1.1vw,14px)] font-medium transition-colors hover:text-electric ${isActive ? "border-electric text-electric" : "border-transparent text-[#45464d]"}`}
                href={item.href}
                key={item.label}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

<<<<<<< HEAD
        <div className="hidden shrink-0 items-center gap-2 min-[901px]:flex min-[1201px]:gap-4">
          {authChecked && user?.role === "USER" && (
=======
        <div className="hidden shrink-0 items-center gap-2 min-[901px]:flex min-[1051px]:gap-3">
          {authChecked && user && CLIENT_ROLES.includes(user.role as (typeof CLIENT_ROLES)[number]) && (
>>>>>>> f356c5b95d0c72caff868235eca36efbc595fb0d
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
          <ActionLink
            href="/planner"
            variant="dark"
            className="min-h-10 rounded-xl px-4 text-[12px] font-semibold min-[1201px]:min-h-11 min-[1201px]:px-6 min-[1201px]:text-[14px]"
          >
            Rencanakan Acara
          </ActionLink>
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
