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
    <header className="sticky top-0 z-20 h-[72px] border-b border-navy/5 bg-canvas/90 backdrop-blur-xl min-[901px]:h-20">
      <Container className="relative flex h-full items-center justify-between gap-[18px] min-[901px]:gap-7">
        <Link
          className="shrink-0 text-[26px] font-bold tracking-[-1.3px] text-navy"
          href="/#hero"
          aria-label="EOHub, beranda"
        >
          EO<span className="text-electric">Hub</span>
        </Link>

        <nav
          className="hidden h-full items-center gap-[clamp(18px,2.4vw,36px)] min-[901px]:flex"
          aria-label="Navigasi utama"
        >
          {navigation.map((item: NavigationItem) => {
            const isActive = navigationPath(item.href) === activeHref;
            return (
              <Link
                aria-current={isActive ? "page" : undefined}
                className={`relative inline-flex h-full items-center text-[13px] font-medium text-[#565d69] transition-colors hover:text-electric ${isActive ? "text-electric after:absolute after:bottom-5 after:left-0 after:h-0.5 after:w-full after:bg-electric" : ""}`}
                href={item.href}
                key={item.label}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden shrink-0 items-center gap-3 min-[901px]:flex min-[1051px]:gap-5">
          <Link
            className="text-[13px] font-semibold text-[#4b5360] transition-colors hover:text-electric"
            href={accountLink.href}
          >
            {accountLink.label}
          </Link>
          <ActionLink
            href="/packages"
            variant="dark"
            className="px-4 min-[1051px]:px-[22px]"
          >
            Rencanakan Acara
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
