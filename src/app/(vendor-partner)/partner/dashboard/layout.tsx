import { Suspense, type ReactNode } from "react";
import PartnerDashboard from "@/components/partner/partner-dashboard";
import { requireRolePage } from "@/server/lib/require-role-page";

async function PartnerLayoutLoader({ children }: { children: ReactNode }) {
  const user = await requireRolePage(["PARTNER"]);
  return <PartnerDashboard user={user}>{children}</PartnerDashboard>;
}

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-canvas font-eohub text-sm text-muted">
          Memuat dashboard partner...
        </main>
      }
    >
      <PartnerLayoutLoader>{children}</PartnerLayoutLoader>
    </Suspense>
  );
}
