import type { ReactNode } from "react";
import PartnerDashboard from "@/components/partner/partner-dashboard";

export default function Layout({ children }: { children: ReactNode }) {
  return <PartnerDashboard>{children}</PartnerDashboard>;
}
