import type { Metadata } from "next";
import AdminUserRoles from "@/components/admin/admin-user-roles";

export const metadata: Metadata = {
  title: "User Management & Permissions - EOHub Admin",
  description: "Kelola akun pengguna dan tinjau akses berdasarkan role.",
};

export default function AdminUserRolesPage() {
  return <AdminUserRoles />;
}
