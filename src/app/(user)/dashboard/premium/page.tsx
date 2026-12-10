import type { Metadata } from "next";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Dashboard - EOHub",
  description: "Ringkasan acara dan pesanan Anda di EOHub.",
};

export default function PremiumDashboardPage() {
  redirect("/dashboard");
}
