import Link from "next/link";
import {
  navigation,
  navigationPath,
  type NavigationItem,
} from "./data";
import { ActionLink, Container } from "./ui";
import MobileNavigation from "./mobile-navigation";

export default function Header({
  activeHref,
  accountLink,
}: {
  activeHref: string;
  accountLink: { href: string; label: string };
}) {
  return (
    <header className="sticky top-0 z-20 h-16 border-b border-navy/5 bg-canvas/90 backdrop-blur-xl min-[901px]:h-[68px]">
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
          <Link
            className="inline-flex min-h-10 items-center justify-center  px-3 text-[12px] font-semibold text-[#4b5360] transition-colors hover:text-electric"
            href={accountLink.href}
          >
            {accountLink.label}
          </Link>
          <ActionLink
            href="/register"
            variant="dark"
            compact
            quiet
            square
          >
            Daftar
          </ActionLink>
        </div>

        <MobileNavigation
          items={navigation}
          activeHref={activeHref}
          accountLink={accountLink}
        />
      </Container>
    </header>
  );
}
