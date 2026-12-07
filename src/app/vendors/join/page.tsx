import type { Metadata } from "next";
import VendorsPage from "@/components/pages/vendors-page";

export const metadata: Metadata = {
  title: "Jadi Vendor EOHub",
  description: "Pelajari persiapan bergabung sebagai vendor EOHub.",
};

export default function Page() {
  return <VendorsPage />;
}
