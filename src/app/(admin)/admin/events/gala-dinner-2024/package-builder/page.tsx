import type { Metadata } from "next";
import PackageBuilder from "@/components/admin/package-builder";

export const metadata: Metadata = {
  title: "Package Builder - EOHub Admin",
  description: "Susun komponen dan simulasi biaya acara korporat.",
};

export default function PackageBuilderPage() {
  return <PackageBuilder />;
}
