import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import CorporateClientDetail from "@/components/admin/corporate-client-detail";
import { corporateClients } from "@/components/admin/customer-data";

export const metadata: Metadata = {
  title: "Detail Klien Korporat - EOHub Admin",
};

async function CorporateClientContent({
  params,
}: {
  params: Promise<{ clientId: string }>;
}) {
  const { clientId } = await params;
  const client = corporateClients.find((item) => item.id === clientId);

  if (!client) notFound();

  return <CorporateClientDetail client={client} />;
}

export default function CorporateClientPage({
  params,
}: PageProps<"/admin/customers/corporate/[clientId]">) {
  return (
    <Suspense
      fallback={
        <div className="space-y-4" aria-busy="true" aria-label="Memuat detail perusahaan">
          <div className="h-8 w-64 animate-pulse rounded bg-[#e6e8ea]" />
          <div className="h-48 animate-pulse rounded-[24px] bg-white" />
          <div className="h-64 animate-pulse rounded-[24px] bg-white" />
        </div>
      }
    >
      <CorporateClientContent params={params} />
    </Suspense>
  );
}
