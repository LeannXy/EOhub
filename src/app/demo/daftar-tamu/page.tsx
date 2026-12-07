import type { Metadata } from "next";
import PersonalDashboard from "@/components/user/personal-dashboard";

export const metadata: Metadata = {
  title: "Pratinjau Daftar Tamu | EOHub",
  description: "Pratinjau halaman daftar tamu EOHub dengan data contoh.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function Page() {
  return <PersonalDashboard activeSection="tamu" />;
}
