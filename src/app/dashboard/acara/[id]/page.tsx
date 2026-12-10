import { redirect } from "next/navigation";
import { requireRolePage } from "@/server/lib/require-role-page";

export default async function EventDetailPage() {
  const user = await requireRolePage(["USER"]);
  if (user.role !== "USER") return redirect("/");
  return redirect("/dashboard/acara-saya");
}