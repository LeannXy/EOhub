import type { Metadata } from "next";
import PartnerDashboardPage from "@/components/partner/partner-dashboard-page";

export const metadata: Metadata = {
  title: "Dashboard Partner - EOHub",
  description: "Kelola permintaan, acara, paket, dan pembayaran Partner EOHub.",
};

export default function Page() {
  return <PartnerDashboardPage activeSection="overview" />;
}
