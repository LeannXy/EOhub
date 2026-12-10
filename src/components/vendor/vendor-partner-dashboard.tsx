"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  CalendarCheck2,
  CalendarDays,
  FileText,
  Images,
  LayoutDashboard,
  Menu,
  MessageSquare,
  Package,
  Plus,
  ReceiptText,
  Settings,
  ShoppingCart,
  Star,
  UserRound,
  WalletCards,
  X,
} from "lucide-react";
import { useState } from "react";
import { LogoutButton } from "@/components/auth/LogoutButton";
import { getInitials, type AuthUserWithProfile } from "@/types/auth";
import VendorSection, { type VendorSectionId } from "./vendor-section";
import { vendorPartnerSections, vendorSections } from "./vendor-sections";

const navigation = [
  { label: "Dashboard", href: "/vendor/dashboard", icon: LayoutDashboard },
  { label: "Order Requests", href: "/vendor/dashboard/order-requests", icon: ShoppingCart },
  { label: "Quotation Requests", href: "/vendor/dashboard/quotation-requests", icon: ReceiptText },
  { label: "Confirmed Events", href: "/vendor/dashboard/confirmed-events", icon: CalendarCheck2 },
  { label: "Calendar", href: "/vendor/dashboard/calendar", icon: CalendarDays },
  { label: "Services & Packages", href: "/vendor/dashboard/services-packages", icon: Package },
  { label: "Price List", href: "/vendor/dashboard/price-list", icon: FileText },
  { label: "Portfolio", href: "/vendor/dashboard/portfolio", icon: Images },
  { label: "Payments", href: "/vendor/dashboard/payments", icon: WalletCards },
  { label: "Reviews", href: "/vendor/dashboard/reviews", icon: Star },
  { label: "Documents", href: "/vendor/dashboard/documents", icon: FileText },
  { label: "Messages", href: "/vendor/dashboard/messages", icon: MessageSquare },
  { label: "Profile", href: "/vendor/dashboard/profile", icon: UserRound },
  { label: "Settings", href: "/vendor/dashboard/settings", icon: Settings },
] as const;

const mobileNavigation = [
  navigation[0],
  { label: "Orders", href: navigation[1].href, icon: ShoppingCart },
  navigation[4],
  navigation[11],
] as const;

const sectionTitles = Object.fromEntries(
  [
    ...Object.entries(vendorSections).map(([section, details]) => [
      `/vendor/dashboard/${section}`,
      details.title,
    ]),
    ...Object.entries(vendorPartnerSections).map(([section, details]) => [
      `/vendor/dashboard/${section}`,
      details.title,
    ]),
  ],
);

function isActivePath(pathname: string, href: string) {
  return href === "/vendor/dashboard"
    ? pathname === href
    : pathname === href || pathname.startsWith(`${href}/`);
}

export default function VendorPartnerDashboard({
  activeSection,
  user,
}: {
  activeSection: string;
  user: AuthUserWithProfile;
}) {
  const [moreOpen, setMoreOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState(user);
  const pathname = usePathname();
  const isDashboard = activeSection === "ringkasan";
  const isLegacySection = activeSection in vendorSections;
  const title =
    pathname === "/vendor/dashboard"
      ? "Dashboard"
      : (sectionTitles[pathname] as string | undefined) ?? "Coming Soon";
  const initials = getInitials(
    currentUser.businessProfile?.businessName || currentUser.username,
    "VN",
  );
  const moreNavigation = navigation.filter(
    ({ href }) => !mobileNavigation.some((item) => item.href === href),
  );

  const sidebarLink = ({
    label,
    href,
    icon: Icon,
  }: (typeof navigation)[number]) => {
    const active = isActivePath(pathname, href);
    return (
      <Link
        key={href}
        href={href}
        onClick={() => setMoreOpen(false)}
        aria-current={active ? "page" : undefined}
        className={`mx-2 flex min-h-10 items-center gap-2.5 rounded-lg px-3 text-[13px] transition-colors min-[901px]:min-h-8 min-[901px]:gap-2 min-[901px]:px-2.5 min-[901px]:text-[11px] ${
          active
            ? "bg-[#346cef] font-semibold text-white"
            : "text-[#7883a3] hover:bg-white/10 hover:text-white"
        }`}
      >
        <Icon size={20} className="min-[901px]:size-4" aria-hidden="true" />
        {label}
      </Link>
    );
  };

  return (
    <div className="min-h-screen bg-[#f7f9fb] font-eohub text-[#191c1e]">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col overflow-hidden bg-[#0e1b35] text-white min-[901px]:flex">
        <Link
          href="/"
          className="mx-5 mt-5 mb-5 flex shrink-0 items-center gap-2.5"
          aria-label="EOHub Executive, beranda"
        >
          <span className="grid size-10 shrink-0 place-items-center rounded-full border-2 border-[#c5c6ce] bg-white text-xs font-bold text-[#0e1b35]">
            {initials}
          </span>
          <span className="leading-tight">
            <strong className="block text-lg font-bold">
              EOHub
              <br />
              Executive
            </strong>
            <small className="mt-1 block text-[11px] text-[#7883a3]">Vendor Portal</small>
          </span>
        </Link>

        <Link
          href="/vendor/dashboard/services-packages"
          className="mx-5 flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[#0051d5] px-3 text-[11px] font-bold text-white transition-colors hover:bg-[#346cef]"
        >
          <Plus size={14} aria-hidden="true" />
          New Service
        </Link>

        <nav
          className="mt-3 min-h-0 flex-1 space-y-0 overflow-y-auto px-0 py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          aria-label="Vendor navigation"
        >
          {navigation.slice(0, 13).map(sidebarLink)}
        </nav>

        <div className="shrink-0 space-y-1 border-t border-white/20 px-0 py-2">
          {sidebarLink(navigation[13])}
          <LogoutButton
            label="Log Out"
            className="flex min-h-8 w-full items-center gap-2 rounded-lg px-2.5 text-[11px] text-[#7883a3] transition-colors hover:bg-white/10 hover:text-white disabled:opacity-60"
          />
        </div>
      </aside>

      <header className="fixed inset-x-0 top-0 z-30 flex h-16 items-center justify-between border-b border-[#c5c6ce] bg-white px-4 min-[901px]:hidden">
        <Link href="/" className="text-2xl font-bold tracking-tight text-black">
          EOHub
        </Link>
        <div className="flex items-center gap-4">
          <button
            type="button"
            className="grid size-10 place-items-center rounded-full text-[#45464d]"
            aria-label="Notifications"
          >
            <Bell size={22} />
          </button>
          <Link
            href="/vendor/dashboard/profile"
            className="grid size-8 place-items-center overflow-hidden rounded-full border border-[#c5c6ce] bg-[#f2f4f6] text-xs font-bold text-[#0e1b35]"
            aria-label="Vendor profile"
          >
            {initials}
          </Link>
        </div>
      </header>

      <div className="pt-16 min-[901px]:ml-60 min-[901px]:pt-0">
        <main className="mx-auto min-h-screen w-full max-w-[1360px] px-4 pb-28 pt-6 min-[901px]:px-8 min-[901px]:pb-8 min-[901px]:pt-8">
          {isDashboard || isLegacySection ? (
            <VendorSection
              activeSection={activeSection as VendorSectionId}
              globalQuery=""
              user={currentUser}
              onUserUpdated={setCurrentUser}
            />
          ) : (
            <section>
              <h1 className="text-[32px] font-bold leading-tight tracking-[-.02em] text-[#191c1e] min-[901px]:text-[48px]">
                {title}
              </h1>
              <div className="mt-8 rounded-2xl border border-[#e6e8ea] bg-white px-6 py-12 text-center shadow-sm">
                <p className="text-lg font-semibold text-[#0e1b35]">Coming Soon</p>
              </div>
            </section>
          )}
        </main>
      </div>

      <nav
        className="fixed inset-x-0 bottom-0 z-40 flex h-20 items-center justify-around border-t border-white/10 bg-[#0e1b35] px-2 pb-[env(safe-area-inset-bottom)] min-[901px]:hidden"
        aria-label="Mobile vendor navigation"
      >
        {mobileNavigation.map(({ label, href, icon: Icon }) => {
          const active = isActivePath(pathname, href);
          return (
            <Link
              key={href}
              href={href}
              className={`flex w-16 flex-col items-center gap-1 text-[10px] ${
                active ? "font-bold text-[#0051d5]" : "text-[#7883a3]"
              }`}
              aria-current={active ? "page" : undefined}
            >
              <span
                className={`grid size-10 place-items-center rounded-full ${
                  active ? "bg-[#346cef] text-white" : ""
                }`}
              >
                <Icon size={22} aria-hidden="true" />
              </span>
              {label}
            </Link>
          );
        })}
        <button
          type="button"
          onClick={() => setMoreOpen(true)}
          className={`flex w-16 flex-col items-center gap-1 text-[10px] ${
            moreOpen || moreNavigation.some((item) => isActivePath(pathname, item.href))
              ? "font-bold text-[#0051d5]"
              : "text-[#7883a3]"
          }`}
          aria-expanded={moreOpen}
          aria-controls="vendor-more-navigation"
        >
          <span
            className={`grid size-10 place-items-center rounded-full ${
              moreOpen ? "bg-[#346cef] text-white" : ""
            }`}
          >
            <Menu size={22} aria-hidden="true" />
          </span>
          More
        </button>
      </nav>

      {moreOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#0e1b35]/50 min-[901px]:hidden"
          onClick={() => setMoreOpen(false)}
        >
          <section
            id="vendor-more-navigation"
            role="dialog"
            aria-modal="true"
            aria-label="More vendor navigation"
            onClick={(event) => event.stopPropagation()}
            className="absolute inset-x-0 bottom-0 max-h-[85dvh] overflow-y-auto rounded-t-2xl bg-white px-4 pb-24 pt-5"
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-[#0e1b35]">More</h2>
              <button
                type="button"
                onClick={() => setMoreOpen(false)}
                className="grid size-9 place-items-center rounded-full text-[#45464d] hover:bg-[#f2f4f6]"
                aria-label="Close more navigation"
              >
                <X size={20} />
              </button>
            </div>
            <nav className="space-y-1" aria-label="More vendor pages">
              {moreNavigation.map(sidebarLink)}
            </nav>
          </section>
        </div>
      )}
    </div>
  );
}
