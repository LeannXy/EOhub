import { redirect } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { requireRolePage } from "@/server/lib/require-role-page";

async function PartnerDashboardRedirect({ children }: { children: ReactNode }) {
  await requireRolePage(["PARTNER"]);
  redirect("/dashboard");
  return children;
}

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-canvas font-eohub text-sm text-muted">
          Mengalihkan ke dashboard Corporate Partner...
        </main>
      }
    >
      <PartnerDashboardRedirect>{children}</PartnerDashboardRedirect>
    </Suspense>
  );
}
