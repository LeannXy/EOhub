import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import VendorDashboard from "@/components/vendor/vendor-partner-dashboard";
import {
  vendorPartnerSections,
  vendorSections,
  type VendorPartnerSectionId,
} from "@/components/vendor/vendor-sections";
import { requireRolePage } from "@/server/lib/require-role-page";

export function generateStaticParams() {
  return [
    ...Object.keys(vendorSections),
    ...Object.keys(vendorPartnerSections),
  ].map((section) => ({ section }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ section: string }>;
}): Promise<Metadata> {
  const { section } = await params;
  const meta =
    section in vendorSections
      ? vendorSections[section as keyof typeof vendorSections]
      : section in vendorPartnerSections
        ? vendorPartnerSections[section as VendorPartnerSectionId]
        : null;
  if (!meta) notFound();
  return { title: `${meta.title} - EOHub` };
}

async function VendorSectionLoader({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  if (!(section in vendorSections) && !(section in vendorPartnerSections)) notFound();
  const user = await requireRolePage(["VENDOR"]);

  return (
    <VendorDashboard
      activeSection={section}
      user={user}
    />
  );
}

export default function Page({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-canvas font-eohub text-sm text-muted">
          Memuat dashboard vendor...
        </main>
      }
    >
      <VendorSectionLoader params={params} />
    </Suspense>
  );
}
