import type { Metadata } from "next";
import CustomerManagement from "@/components/admin/customer-management";

export const metadata: Metadata = {
  title: "Klien Personal - EOHub Admin",
  description: "Kelola klien personal EOHub.",
};

export default function PersonalClientsPage() {
  return <CustomerManagement view="personal" />;
}
