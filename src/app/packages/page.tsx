import type { Metadata } from "next";
import { Suspense } from "react";
import PackageRecommendations from "@/components/pages/packages/package-recommendations";
import { inspirations } from "@/components/pages/inspirations/data";
import SiteLayout from "@/components/site/site-layout";

type PackageSearchParams = {
  concept?: string | string[];
};

export const metadata: Metadata = {
  title: "Rekomendasi Paket Acara EOHub",
  description:
    "Bandingkan rekomendasi paket acara berdasarkan kebutuhan dan anggaran Anda.",
};

async function RecommendationsWithConcept({
  searchParams,
}: {
  searchParams: Promise<PackageSearchParams>;
}) {
  const { concept } = await searchParams;
  const conceptSlug = Array.isArray(concept) ? concept[0] : concept;
  const selectedConcept = inspirations.find(
    (inspiration) => inspiration.slug === conceptSlug,
  );

  return (
    <SiteLayout activeHref="/packages">
      <main>
        <PackageRecommendations conceptTitle={selectedConcept?.title} />
      </main>
    </SiteLayout>
  );
}

export default function Page({
  searchParams,
}: {
  searchParams: Promise<PackageSearchParams>;
}) {
  return (
    <Suspense
      fallback={
        <SiteLayout activeHref="/packages">
          <main />
        </SiteLayout>
      }
    >
      <RecommendationsWithConcept searchParams={searchParams} />
    </Suspense>
  );
}
