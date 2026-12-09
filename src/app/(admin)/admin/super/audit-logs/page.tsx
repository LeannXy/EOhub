import type { Metadata } from "next";
import AdminAuditLogs from "@/components/admin/admin-audit-logs";

export const metadata: Metadata = {
  title: "Audit Log - EOHub Admin",
  description: "Jejak keputusan dan tindakan Super Admin.",
};

export default function AuditLogsPage() {
  return <AdminAuditLogs />;
}
