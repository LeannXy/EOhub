import { Suspense } from "react";
import { requireRolePage } from "@/server/lib/require-role-page";
import SavedPackagesClient from "@/components/pages/saved-packages/saved-packages-client";
import SiteLayout from "@/components/site/site-layout";

export const metadata = {
  title: "Favorit - EOHub",
};

export default function FavoritesPage() {
  return (
    <SiteLayout activeHref="/favorites">
      <Suspense fallback={<main className="min-h-[65vh] bg-[#f0f2f5]" />}>
        <AuthenticatedFavorites />
      </Suspense>
    </SiteLayout>
  );
}

async function AuthenticatedFavorites() {
  const user = await requireRolePage(["USER", "CLIENT_CORPORATE"]);
  return <SavedPackagesClient userId={user.id} />;
}
