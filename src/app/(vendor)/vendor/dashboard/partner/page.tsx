import { Suspense } from "react";
import PartnershipWorkspace from "@/components/shared/partnership-workspace";
import VendorDashboard from "@/components/vendor/vendor-dashboard";
import { requireRolePage } from "@/server/lib/require-role-page";

async function PartnerDashboardLoader() {
  const user = await requireRolePage(["VENDOR"]);
  return (
    <VendorDashboard activeSection="partners" user={user}>
      <PartnershipWorkspace role="VENDOR" />
    </VendorDashboard>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<main className="p-8 text-sm text-muted">Memuat partner...</main>}>
      <PartnerDashboardLoader />
    </Suspense>
  );
}
