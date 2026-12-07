import type { Metadata } from "next";
import VendorDashboard from "@/components/vendor/vendor-dashboard";

export const metadata: Metadata = {
  title: "Ringkasan Vendor - EOHub",
  description: "Dashboard operasional vendor EOHub.",
};

export default function Page() {
  return <VendorDashboard activeSection="ringkasan" />;
}
