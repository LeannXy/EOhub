import SiteLayout from "../site/site-layout";
import CatalogBrowser from "./packages/catalog-browser";
import type { PublicVendorPackage } from "@/types/vendor-package";

export default function PackagesPage({
  packages,
  conceptTitle,
  loading = false,
}: {
  packages: PublicVendorPackage[];
  conceptTitle?: string;
  loading?: boolean;
}) {
  return (
    <SiteLayout activeHref="/packages">
      <main>
        <CatalogBrowser packages={packages} conceptTitle={conceptTitle} loading={loading} />
      </main>
    </SiteLayout>
  );
}
