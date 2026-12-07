import { notFound } from "next/navigation";
import PackageCustomization from "@/components/pages/packages/package-customization";
import { catalogPackages } from "@/components/pages/packages/catalog-data";
import SiteLayout from "@/components/site/site-layout";

export function generateStaticParams() {
  return catalogPackages.map((item) => ({ slug: item.slug }));
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const item = catalogPackages.find((packageItem) => packageItem.slug === slug);
  if (!item) notFound();
  return <SiteLayout activeHref="/packages"><PackageCustomization item={item} /></SiteLayout>;
}
