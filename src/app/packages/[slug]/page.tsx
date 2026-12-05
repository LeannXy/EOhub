import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import PackageDetail from "@/components/pages/packages/package-detail";
import { catalogPackages } from "@/components/pages/packages/catalog-data";
import SiteLayout from "@/components/site/site-layout";

export function generateStaticParams() {
  return catalogPackages.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const item = catalogPackages.find((packageItem) => packageItem.slug === slug);
  return {
    title: item ? `${item.name} - EOHub` : "Paket Acara - EOHub",
  };
}

async function PackageDetailRoute({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const item = catalogPackages.find((packageItem) => packageItem.slug === slug);
  if (!item) notFound();

  return (
    <SiteLayout activeHref="/packages">
      <PackageDetail item={item} />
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
      <PackageDetailRoute params={params} />
    </Suspense>
  );
}
