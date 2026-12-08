import { notFound } from "next/navigation";
import { Suspense } from "react";
import PackageCustomization from "@/components/pages/packages/package-customization";
import { catalogPackages } from "@/components/pages/packages/catalog-data";
import SiteLayout from "@/components/site/site-layout";
import { getCatalogPackage } from "@/server/lib/public-package-catalog";

export function generateStaticParams() {
  return catalogPackages.map((item) => ({ slug: item.slug }));
}

async function CustomizePackageRoute({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const item = await getCatalogPackage(slug);
  if (!item) notFound();
  return <SiteLayout activeHref="/packages"><PackageCustomization item={item} /></SiteLayout>;
}

export default function Page({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense fallback={<SiteLayout activeHref="/packages"><main /></SiteLayout>}>
      <CustomizePackageRoute params={params} />
    </Suspense>
  );
}
