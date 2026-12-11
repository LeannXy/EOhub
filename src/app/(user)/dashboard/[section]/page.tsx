import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import ClientDashboard, { type ClientDashboardSection } from "@/components/user/client-dashboard";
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
  "pengaturan",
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
  pengaturan: "Pengaturan",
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
  const user = await requireRolePage(["USER", "CLIENT_CORPORATE", "PARTNER"]);
  if (user.role === "CLIENT_CORPORATE" || user.role === "PARTNER") redirect("/dashboard");

  return (
    <ClientDashboard user={user} activeSection={section as ClientDashboardSection} />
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
