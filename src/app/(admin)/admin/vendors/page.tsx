import { Suspense } from "react";
import VendorManagement from "@/components/admin/vendor-management";
import { listAdminBusinessPartners } from "@/server/services/admin-business-partner.service";

export default function VendorsPage() {
  return (
    <Suspense
      fallback={
        <p className="rounded-2xl border border-line bg-white p-6 text-sm text-muted">
          Memuat daftar Vendor &amp; Partner...
        </p>
      }
    >
      <VendorDirectory />
    </Suspense>
  );
}

async function VendorDirectory() {
  const businessPartners = await listAdminBusinessPartners();
  return <VendorManagement businessPartners={businessPartners} />;
}
