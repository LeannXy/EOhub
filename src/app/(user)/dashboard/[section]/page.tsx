import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import PersonalDashboard from "@/components/user/personal-dashboard";
import {
  dashboardSections,
  type DashboardSectionId,
} from "@/components/user/dashboard-sections";
import { requireRolePage } from "@/server/lib/require-role-page";

export function generateStaticParams() {
  return Object.keys(dashboardSections).map((section) => ({ section }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ section: string }>;
}): Promise<Metadata> {
  const { section } = await params;
  if (!(section in dashboardSections)) return { title: "Dashboard EOHub" };
  const meta =
    dashboardSections[section as DashboardSectionId];
  return {
    title: `${meta.title} - EOHub`,
    description: meta.description,
  };
}

async function UserSectionLoader({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  if (!(section in dashboardSections)) notFound();
  const user = await requireRolePage(["USER"]);

  return (
    <PersonalDashboard
      activeSection={section as DashboardSectionId}
      user={user}
    />
  );
}

export default function Page({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-canvas font-eohub text-sm text-muted">
          Memuat dashboard...
        </main>
      }
    >
      <UserSectionLoader params={params} />
    </Suspense>
  );
}
