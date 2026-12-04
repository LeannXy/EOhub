import SiteLayout from "../site/site-layout";
import CatalogBrowser from "./packages/catalog-browser";

export default function PackagesPage({
  conceptTitle,
}: {
  conceptTitle?: string;
}) {
  return (
    <SiteLayout activeHref="/packages">
      <main>
        <CatalogBrowser conceptTitle={conceptTitle} />
      </main>
    </SiteLayout>
  );
}
