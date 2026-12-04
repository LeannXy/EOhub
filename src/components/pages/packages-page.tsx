import SiteLayout from "../site/site-layout";
import PackageRecommendations from "./packages/package-recommendations";

export default function PackagesPage({
  conceptTitle,
}: {
  conceptTitle?: string;
}) {
  return (
    <SiteLayout activeHref="/packages">
      <main>
        <PackageRecommendations conceptTitle={conceptTitle} />
      </main>
    </SiteLayout>
  );
}
