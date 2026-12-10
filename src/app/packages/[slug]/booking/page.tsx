import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import BookingSubmission from "@/components/pages/packages/booking-submission";
import { catalogPackages } from "@/components/pages/packages/catalog-data";
import SiteLayout from "@/components/site/site-layout";
import { getCatalogPackage } from "@/server/lib/public-package-catalog";

export function generateStaticParams() {
  return catalogPackages.map((item) => ({ slug: item.slug }));
}

export const metadata: Metadata = {
  title: "Ringkasan Pemesanan - EOHub",
};

async function BookingRoute({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const item = await getCatalogPackage(slug);
  if (!item) notFound();

  return (
    <SiteLayout activeHref="/packages">
      <BookingSubmission item={item} />
    </SiteLayout>
  );
}

export default function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<SiteLayout activeHref="/packages"><main /></SiteLayout>}>
      <BookingRoute params={params} />
    </Suspense>
  );
}
