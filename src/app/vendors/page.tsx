import type { Metadata } from "next";
import { VendorDirectory } from "@/components/pages/vendor-directory";

export const metadata: Metadata = {
  title: "Direktori Venue & Vendor - EOHub",
  description: "Temukan venue, vendor, dan layanan untuk merencanakan acara.",
};

export default function Page() {
  return <VendorDirectory />;
}
