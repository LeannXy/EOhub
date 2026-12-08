import type { Metadata } from "next";
import { Suspense } from "react";
import PackagesPage from "@/components/pages/packages-page";
import { inspirations } from "@/components/pages/inspirations/data";
import { listPublicVendorPackages } from "@/server/services/vendor-package.service";

type PackageSearchParams = {
  concept?: string | string[];
  category?: string | string[];
};

export const metadata: Metadata = {
  title: "Katalog Paket Acara EOHub",
  description:
    "Temukan dan bandingkan paket acara EOHub berdasarkan kategori, lokasi, anggaran, dan kapasitas.",
};

async function PackagesWithConcept({
  searchParams,
}: {
  searchParams: Promise<PackageSearchParams>;
}) {
  const { concept, category } = await searchParams;
  const conceptSlug = Array.isArray(concept) ? concept[0] : concept;
  const initialCategory = Array.isArray(category) ? category[0] : category;
  const selectedConcept = inspirations.find(
    (inspiration) => inspiration.slug === conceptSlug,
  );
  const packages = await listPublicVendorPackages();

  return (
    <PackagesPage
      packages={packages}
      conceptTitle={selectedConcept?.title}
      initialCategory={initialCategory}
    />
  );
}

export default function Page({
  searchParams,
}: {
  searchParams: Promise<PackageSearchParams>;
}) {
  return (
    <Suspense fallback={<PackagesPage packages={[]} loading />}>
      <PackagesWithConcept searchParams={searchParams} />
    </Suspense>
  );
}
