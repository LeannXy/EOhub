import type { ReactNode } from "react";
import Footer from "./footer";
import Header from "./header";
import { plusJakartaSans } from "./fonts";

export default function SiteLayout({
  activeHref,
  accountLink = { href: "/login", label: "Masuk" },
  children,
}: {
  activeHref: string;
  accountLink?: { href: string; label: string };
  children: ReactNode;
}) {
  return (
    <div
      className={`${plusJakartaSans.variable} site-page min-h-screen bg-canvas font-eohub text-[#191c1e]`}
    >
      <Header activeHref={activeHref} accountLink={accountLink} />
      {children}
      <Footer />
    </div>
  );
}
