import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import VendorDashboard from "@/components/vendor/vendor-dashboard";
import {
  vendorSections,
  type VendorSectionId,
} from "@/components/vendor/vendor-sections";
import { requireRolePage } from "@/server/lib/require-role-page";

export function generateStaticParams() {
  return Object.keys(vendorSections).map((section) => ({ section }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ section: string }>;
}): Promise<Metadata> {
  const { section } = await params;
  if (!(section in vendorSections)) return { title: "Dashboard Vendor - EOHub" };
  const meta = vendorSections[section as VendorSectionId];
  if (section === "kalender") {
    return { title: "EOHub", description: meta.description };
  }
  return { title: `${meta.title} - EOHub`, description: meta.description };
}

async function VendorSectionLoader({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  if (!(section in vendorSections)) notFound();
  const user = await requireRolePage(["VENDOR"]);

  return (
    <VendorDashboard
      activeSection={section as VendorSectionId}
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
