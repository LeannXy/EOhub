import type { Metadata } from "next";
import { Suspense } from "react";
import PackagesPage from "@/components/pages/packages-page";
import { inspirations } from "@/components/pages/inspirations/data";

export const metadata: Metadata = {
  title: "Katalog Paket Acara EOHub",
  description:
    "Temukan dan bandingkan paket acara EOHub berdasarkan kategori, lokasi, anggaran, dan kapasitas.",
};

async function PackagesWithConcept({
  searchParams,
}: {
  searchParams: Promise<{ concept?: string | string[] }>;
}) {
  const { concept } = await searchParams;
  const conceptSlug = Array.isArray(concept) ? concept[0] : concept;
  const selectedConcept = inspirations.find(
    (inspiration) => inspiration.slug === conceptSlug,
  );

  return <PackagesPage conceptTitle={selectedConcept?.title} />;
}

export default function Page({
  searchParams,
}: {
  searchParams: Promise<{ concept?: string | string[] }>;
}) {
  return (
    <Suspense fallback={<PackagesPage />}>
      <PackagesWithConcept searchParams={searchParams} />
    </Suspense>
  );
}
