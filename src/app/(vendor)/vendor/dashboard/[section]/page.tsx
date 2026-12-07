import type { Metadata } from "next";
import { notFound } from "next/navigation";
import VendorDashboard from "@/components/vendor/vendor-dashboard";
import {
  vendorSections,
  type VendorSectionId,
} from "@/components/vendor/vendor-sections";

export function generateStaticParams() {
  return Object.keys(vendorSections).map((section) => ({ section }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ section: string }>;
}): Promise<Metadata> {
  const { section } = await params;
  if (!(section in vendorSections)) return { title: "Dashboard Vendor - EOHub" };
  const meta = vendorSections[section as VendorSectionId];
  return { title: `${meta.title} - EOHub`, description: meta.description };
}

export default async function Page({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  if (!(section in vendorSections)) notFound();
  return (
    <VendorDashboard activeSection={section as VendorSectionId} />
  );
}
