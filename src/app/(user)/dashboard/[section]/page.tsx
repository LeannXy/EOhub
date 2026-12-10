import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
<<<<<<< HEAD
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
=======
import ClientDashboard, { type ClientDashboardSection } from "@/components/user/client-dashboard";
>>>>>>> f356c5b95d0c72caff868235eca36efbc595fb0d
import { requireRolePage } from "@/server/lib/require-role-page";

const clientSections = [
  "acara-saya",
  "rencana",
  "proposal",
  "timeline",
  "persetujuan",
  "undangan",
  "tamu",
  "pembayaran",
  "dokumen",
  "pesan",
  "ai",
  "profil",
] as const;

const sectionTitles: Record<(typeof clientSections)[number], string> = {
  "acara-saya": "Acara Saya",
  rencana: "Rencana Tersimpan",
  proposal: "Proposal",
  timeline: "Timeline",
  persetujuan: "Persetujuan",
  undangan: "Undangan Digital",
  tamu: "Daftar Tamu",
  pembayaran: "Pembayaran",
  dokumen: "Dokumen",
  pesan: "Pesan",
  ai: "EOHub AI",
  profil: "Profil",
};

export function generateStaticParams() {
  return clientSections.map((section) => ({ section }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ section: string }>;
}): Promise<Metadata> {
  const { section } = await params;
  if (!clientSections.includes(section as (typeof clientSections)[number])) {
    return { title: "Dashboard EOHub" };
  }
  return {
    title: `${sectionTitles[section as (typeof clientSections)[number]]} - EOHub`,
    description: "Halaman client EOHub.",
  };
}

async function UserSectionLoader({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  if (!clientSections.includes(section as (typeof clientSections)[number])) notFound();
  const user = await requireRolePage(["USER", "CLIENT_CORPORATE"]);
  if (user.role === "CLIENT_CORPORATE") redirect("/dashboard");

  return (
<<<<<<< HEAD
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
=======
    <ClientDashboard user={user} activeSection={section as ClientDashboardSection} />
>>>>>>> f356c5b95d0c72caff868235eca36efbc595fb0d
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
