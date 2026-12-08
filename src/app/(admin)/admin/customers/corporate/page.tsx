import type { Metadata } from "next";
import CustomerManagement from "@/components/admin/customer-management";

export const metadata: Metadata = {
  title: "Partner Korporat - EOHub Admin",
  description: "Kelola akun dan partner korporat EOHub.",
};

export default function CorporatePartnersPage() {
  return <CustomerManagement view="corporate" />;
}
