import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import ClientEventsDashboard from "@/components/user/client-events-dashboard";
import CustomerReviewsDashboard from "@/components/user/customer-reviews-dashboard";
import ClientDashboardShell from "@/components/user/client-dashboard-shell";
import DashboardSection from "@/components/user/dashboard-section";
import PaymentHistoryDashboard from "@/components/user/payment-history-dashboard";
import EventPlannerWizard from "@/components/shared/event-planner-wizard";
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
  const meta = dashboardSections[section as DashboardSectionId];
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
  const user = await requireRolePage(["USER", "CLIENT_CORPORATE"]);
  if (user.role === "CLIENT_CORPORATE") redirect("/dashboard");

  return (
    <ClientDashboardShell displayName={user.username}>
      {section === "acara-saya" ? (
        <ClientEventsDashboard />
      ) : section === "planner" ? (
        <EventPlannerWizard embedded />
      ) : section === "ulasan" ? (
        <CustomerReviewsDashboard userId={user.id} />
      ) : section === "pembayaran" ? (
        <PaymentHistoryDashboard
          user={{
            id: user.id,
            name: user.username,
            email: user.email,
            phone: user.phone,
          }}
        />
      ) : (
        <DashboardSection section={section as DashboardSectionId} user={user} />
      )}
    </ClientDashboardShell>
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
