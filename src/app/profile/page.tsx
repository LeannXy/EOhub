import { Suspense } from "react";
import { redirect } from "next/navigation";
import { requireRolePage } from "@/server/lib/require-role-page";
import { ROLE_DEFAULT_REDIRECT, type Role } from "@/types/auth";

const PROFILE_ROLES: readonly Role[] = ["USER", "VENDOR", "PARTNER", "ADMIN"];

export default async function ProfilePage() {
  return (
    <Suspense fallback={null}>
      <RedirectToRoleDashboard />
    </Suspense>
  );
}

async function RedirectToRoleDashboard(): Promise<never> {
  const user = await requireRolePage(PROFILE_ROLES);
  redirect(ROLE_DEFAULT_REDIRECT[user.role]);
}
