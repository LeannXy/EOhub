import type { Metadata } from "next";
import { Suspense } from "react";
import PersonalDashboard from "@/components/user/personal-dashboard";
import { requireRolePage } from "@/server/lib/require-role-page";

export const metadata: Metadata = {
  title: "Dashboard Premium - EOHub",
  description: "Dashboard perencanaan acara premium EOHub.",
};

async function PremiumDashboardLoader() {
  const user = await requireRolePage(["USER"]);
  return <PersonalDashboard user={user} />;
}

export default function PremiumDashboardPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-canvas font-eohub text-sm text-muted">
          Memuat dashboard...
        </main>
      }
    >
      <PremiumDashboardLoader />
    </Suspense>
  );
}
