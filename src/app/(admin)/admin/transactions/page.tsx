import type { Metadata } from "next";
import AdminOrders from "@/components/admin/admin-orders";

export const metadata: Metadata = {
  title: "Orders & Disputes - EOHub Admin",
  description: "Pantau pesanan marketplace EOHub.",
};

export default function TransactionsPage() {
  return <AdminOrders />;
}
