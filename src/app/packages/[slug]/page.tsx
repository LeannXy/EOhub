import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import PackageDetail from "@/components/pages/packages/package-detail";
import { catalogPackages } from "@/components/pages/packages/catalog-data";
import SiteLayout from "@/components/site/site-layout";
import { toCatalogPackage } from "@/server/lib/public-package-catalog";
import {
  getPublicVendorPackageById,
  listPublicVendorPackages,
} from "@/server/services/vendor-package.service";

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
  const databaseItem = item ? null : await getPublicVendorPackageById(slug);
  return {
    title: item || databaseItem
      ? `${(item ?? toCatalogPackage(databaseItem!)).name} - EOHub`
      : "Paket Acara - EOHub",
  };
}

async function PackageDetailRoute({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const existingItem = catalogPackages.find((packageItem) => packageItem.slug === slug);
  const databaseItem = existingItem ? null : await getPublicVendorPackageById(slug);
  if (!existingItem && !databaseItem) notFound();

  const item = existingItem ?? toCatalogPackage(databaseItem!);
  const relatedPackages = databaseItem
    ? (await listPublicVendorPackages())
        .filter((packageItem) => packageItem.id !== databaseItem.id)
        .map(toCatalogPackage)
    : undefined;

  return (
    <SiteLayout activeHref="/packages">
      <PackageDetail item={item} relatedPackages={relatedPackages} />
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
