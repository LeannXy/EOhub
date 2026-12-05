import type { Metadata } from "next";
import PersonalDashboard from "@/components/user/personal-dashboard";

export const metadata: Metadata = {
  title: "Dashboard Acara - EOHub",
  description: "Ringkasan persiapan, timeline, pembayaran, dan informasi acara EOHub.",
};

export default function Page() {
  return <PersonalDashboard />;
}
