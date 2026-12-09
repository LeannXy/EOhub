import type { Metadata } from "next";
import { Suspense } from "react";
import PackagesPage from "@/components/pages/packages-page";
import { catalogPackages } from "@/components/pages/packages/catalog-data";
import { inspirations } from "@/components/pages/inspirations/data";
import { listPublicVendorPackages } from "@/server/services/vendor-package.service";
import type { PublicVendorPackage } from "@/types/vendor-package";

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
  const demoPackages: PublicVendorPackage[] = catalogPackages
    .filter((item) => item.isDemo)
    .map((item) => ({
      id: item.slug,
      isDemo: true,
      demoRating: item.rating,
      demoReviewCount: item.reviewCount,
      name: item.name,
      category: item.category,
      description: item.description,
      price: item.price,
      capacity: item.guests.max,
      contents: item.inclusions,
      thumbnailUrl: item.images[0] ?? null,
      supportingImageUrls: item.images.slice(1),
      createdAt: "2026-01-01T00:00:00.000Z",
      vendorName: item.vendor,
      vendorUsername: item.vendorUsername ?? "",
      city: item.location,
    }));

  return (
    <PackagesPage
      packages={[...demoPackages, ...packages]}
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
