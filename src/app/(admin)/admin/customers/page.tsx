import type { Metadata } from "next";
import CustomerManagement from "@/components/admin/customer-management";

export const metadata: Metadata = {
  title: "Customers - EOHub Admin",
  description: "Manage personal clients and corporate accounts in EOHub.",
};

export default function CustomersPage() {
  return <CustomerManagement view="personal" />;
}
