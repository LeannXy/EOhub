import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PersonalDashboard from "@/components/user/personal-dashboard";
import {
  dashboardSections,
  type DashboardSectionId,
} from "@/components/user/dashboard-sections";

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

export default async function Page({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  if (!(section in dashboardSections)) notFound();

  return (
    <PersonalDashboard
      activeSection={section as DashboardSectionId}
    />
  );
}
