import type { Metadata } from "next";
import { Suspense } from "react";
import VendorDashboard from "@/components/vendor/vendor-partner-dashboard";
import { requireRolePage } from "@/server/lib/require-role-page";

export const metadata: Metadata = {
  title: "Ringkasan Vendor - EOHub",
  description: "Dashboard operasional vendor EOHub.",
};

async function VendorDashboardLoader() {
  const user = await requireRolePage(["VENDOR"]);
  return <VendorDashboard activeSection="ringkasan" user={user} />;
}

export default function Page() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-canvas font-eohub text-sm text-muted">
          Memuat dashboard vendor...
        </main>
      }
    >
      <VendorDashboardLoader />
    </Suspense>
  );
}
