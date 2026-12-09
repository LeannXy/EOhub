import type { Metadata } from "next";
import AdminVendors from "@/components/admin/admin-vendors";

export const metadata: Metadata = {
  title: "Vendors & Catalog - EOHub Admin",
  description: "Pantau vendor dan paket catalog dari database EOHub.",
};

export default function VendorsPage() {
  return <AdminVendors />;
}
