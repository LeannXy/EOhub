import type { Metadata } from "next";
import AdminOrders from "@/components/admin/admin-orders";

export const metadata: Metadata = {
  title: "Finance Command Center - EOHub Admin",
  description: "Pantau pembayaran, invoice korporat, dan nilai pesanan EOHub.",
};

export default function TransactionsPage() {
  return <AdminOrders />;
}
