import type { Metadata } from "next";
import AdminUsers from "@/components/admin/admin-users";

export const metadata: Metadata = {
  title: "Users & Partners - EOHub Admin",
  description: "Pantau akun user dan partner dari database EOHub.",
};

export default function UsersPage() {
  return <AdminUsers />;
}
