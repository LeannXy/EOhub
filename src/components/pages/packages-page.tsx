import SiteLayout from "../site/site-layout";
import CatalogBrowser from "./packages/catalog-browser";
import type { PublicVendorPackage } from "@/types/vendor-package";

export default function PackagesPage({
  packages,
  conceptTitle,
  initialCategory,
  loading = false,
}: {
  packages: PublicVendorPackage[];
  conceptTitle?: string;
  initialCategory?: string;
  loading?: boolean;
}) {
  return (
    <SiteLayout activeHref="/packages">
      <main>
        <CatalogBrowser
          packages={packages}
          conceptTitle={conceptTitle}
          initialCategory={initialCategory}
          loading={loading}
        />
      </main>
    </SiteLayout>
  );
}
