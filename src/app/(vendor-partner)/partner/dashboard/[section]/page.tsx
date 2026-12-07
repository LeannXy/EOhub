import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import PartnerDashboardPage from "@/components/partner/partner-dashboard-page";
import {
  partnerSections,
  type PartnerSectionId,
} from "@/components/partner/partner-sections";

export function generateStaticParams() {
  return Object.keys(partnerSections).map((section) => ({ section }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ section: string }>;
}): Promise<Metadata> {
  const { section } = await params;
  if (!(section in partnerSections)) {
    return { title: "Dashboard Partner - EOHub" };
  }
  const meta = partnerSections[section as PartnerSectionId];
  return { title: `${meta.title} - EOHub`, description: meta.description };
}

async function SectionPage({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  if (!(section in partnerSections)) notFound();

  return (
    <PartnerDashboardPage activeSection={section as PartnerSectionId} />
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
        <div className="space-y-4" aria-busy="true" aria-label="Memuat halaman Partner">
          <div className="h-8 w-56 animate-pulse rounded bg-[#e8edf5]" />
          <div className="h-24 animate-pulse rounded-[12px] bg-white" />
          <div className="h-64 animate-pulse rounded-[12px] bg-white" />
        </div>
      }
    >
      <SectionPage params={params} />
    </Suspense>
  );
}
