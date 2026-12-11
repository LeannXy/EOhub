import type { Metadata } from "next";
import AdminSettings from "@/components/admin/admin-settings";

export const metadata: Metadata = {
  title: "Pengaturan - EOHub Admin",
  description: "Pengaturan keamanan dan audit sistem EOHub.",
};

export default function AdminSettingsPage() {
  return <AdminSettings />;
}
