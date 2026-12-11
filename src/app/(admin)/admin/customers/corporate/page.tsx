import type { Metadata } from "next";
import CustomerManagement from "@/components/admin/customer-management";

export const metadata: Metadata = {
  title: "Corporate Partners - EOHub Admin",
  description: "Manage corporate partner accounts in EOHub.",
};

export default function CorporatePartnersPage() {
  return <CustomerManagement view="corporate" />;
}
