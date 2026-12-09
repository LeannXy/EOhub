import type { Metadata } from "next";
import AdminVerifications from "@/components/admin/admin-verifications";

export const metadata: Metadata = {
  title: "Verifikasi Vendor - EOHub Admin",
  description: "Tinjau dan proses pengajuan vendor serta partner EOHub.",
};

export default function VerificationsPage() {
  return <AdminVerifications />;
}
