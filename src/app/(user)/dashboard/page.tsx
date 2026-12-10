import type { Metadata } from "next";
import { Suspense } from "react";
import ClientDashboard from "@/components/user/client-dashboard";
import { requireRolePage } from "@/server/lib/require-role-page";

export const metadata: Metadata = {
  title: "Dashboard - EOHub",
  description: "Ringkasan acara dan pesanan Anda di EOHub.",
};

async function ClientDashboardLoader() {
  const user = await requireRolePage(["USER", "CLIENT_CORPORATE", "PARTNER"]);
  if (user.role === "CLIENT_CORPORATE" || user.role === "PARTNER") {
    const { default: CorporateDashboard } = await import("@/components/corporate/corporate-dashboard");
    return <CorporateDashboard user={user} />;
  }
  return <ClientDashboard user={user} />;
}

export default function Page() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#f7f9fb] font-eohub text-sm text-[#697386]">
          Memuat dashboard...
        </main>
      }
    >
      <ClientDashboardLoader />
    </Suspense>
  );
}
