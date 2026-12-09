"use client";

import Image from "next/image";
import Link from "next/link";
import {
  Bell,
  CalendarDays,
  ChevronRight,
  CircleDollarSign,
  ClipboardCheck,
  Contact,
  CreditCard,
  FileText,
  FolderOpen,
  LayoutDashboard,
  Menu,
  MessageSquare,
  MoreVertical,
  PackageCheck,
  Settings,
  Store,
  Users,
  WalletCards,
  X,
  CalendarCheck,
  Search,
  Send,
  SlidersHorizontal,
} from "lucide-react";
import { useState, type CSSProperties, type ReactNode } from "react";
import { getInitials, type AuthUserWithProfile } from "@/types/auth";
import EventPlannerWizard from "../shared/event-planner-wizard";
import DashboardSection from "./dashboard-section";
import {
  dashboardSections,
  type DashboardSectionId,
} from "./dashboard-sections";

/*
 * TAHAP 1: design tokens khusus Personal Dashboard.
 * Dipasang sebagai CSS variables di <main> saja, jadi tidak menyentuh
 * tailwind config / globals.css dan tidak memengaruhi Vendor Console atau Partner.
 */
const pdTokens = {
  "--pd-canvas": "#F4F3EF",
  "--pd-surface": "#FFFFFF",
  "--pd-line": "#E7E5E0",
  "--pd-ink": "#111111",
  "--pd-text": "#111111",
  "--pd-text-2": "#52525B",
  "--pd-text-3": "#6B6B75",
  "--pd-accent": "#E9F56B",
  "--pd-notify": "#E5533D",
  /* status sesuai alur booking (dipakai di tahap berikutnya) */
  "--pd-st-pending-bg": "#FFF4DD",
  "--pd-st-pending-text": "#8A5A00",
  "--pd-st-confirmed-bg": "#E7EEFB",
  "--pd-st-confirmed-text": "#244A8F",
  "--pd-st-paid-bg": "#E7F5EC",
  "--pd-st-paid-text": "#1F6B3A",
  "--pd-st-rejected-bg": "#FCE9E7",
  "--pd-st-rejected-text": "#9B2C22",
  "--pd-st-neutral-bg": "#EEEDE8",
  "--pd-st-neutral-text": "#55555C",
  "--pd-radius-card": "24px",
} as CSSProperties;

const focusRing =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pd-ink)]";

const iconButton = `grid size-10 place-items-center rounded-full border border-[var(--pd-line)] bg-white text-[var(--pd-text-2)] transition-colors hover:text-[var(--pd-text)] ${focusRing}`;

const sideLink = `flex h-10 items-center gap-3 rounded-full px-4 text-[13px] font-medium transition-colors ${focusRing}`;

const navItems = [
  { label: "Dashboard", icon: LayoutDashboard, href: "/dashboard", section: "dashboard" },
  { label: "Planner", icon: SlidersHorizontal, href: "/dashboard/planner", section: "planner" },
  { label: "Acara Saya", icon: CalendarDays, href: "/dashboard/acara-saya", section: "acara-saya" },
  { label: "Rencana Tersimpan", icon: PackageCheck, href: "/dashboard/rencana", section: "rencana" },
  { label: "Proposal", icon: FileText, href: "/dashboard/proposal", section: "proposal" },
  { label: "Timeline", icon: CalendarCheck, href: "/dashboard/timeline", section: "timeline" },
  { label: "Persetujuan", icon: ClipboardCheck, href: "/dashboard/persetujuan", section: "persetujuan" },
  { label: "Undangan Digital", icon: Send, href: "/dashboard/undangan", section: "undangan" },
  { label: "Daftar Tamu", icon: Users, href: "/dashboard/tamu", section: "tamu" },
  { label: "Pembayaran", icon: CreditCard, href: "/dashboard/pembayaran", section: "pembayaran" },
  { label: "Dokumen", icon: FolderOpen, href: "/dashboard/dokumen", section: "dokumen" },
  { label: "Pesan", icon: MessageSquare, href: "/dashboard/pesan", section: "pesan" },
];

const payments = [
  {
    description: "Down Payment 2 - Dekor",
    date: "15 Sep 2026",
    amount: "Rp15.000.000",
    status: "Upcoming",
  },
  {
    description: "Down Payment 1 - Venue",
    date: "10 Aug 2026",
    amount: "Rp20.000.000",
    status: "Paid",
  },
];

export default function PersonalDashboard({
  activeSection = "dashboard",
  user,
  children,
}: {
  activeSection?: "dashboard" | DashboardSectionId;
  user?: AuthUserWithProfile;
  children?: ReactNode;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [plannerOpen, setPlannerOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState(user);

  const sidebar = (
    <aside className="flex h-full flex-col">
      <Link
        href="/"
        className={`flex items-center gap-3 rounded-[14px] px-1 ${focusRing}`}
        aria-label="EOHub, beranda"
      >
        <span className="grid size-10 place-items-center rounded-[12px] bg-[var(--pd-ink)] text-[11px] font-bold text-white">
          EO
        </span>
        <span>
          <strong className="block text-[20px] leading-tight tracking-[-.02em] text-[var(--pd-text)]">
            EOHub
          </strong>
          <small className="block text-[12px] text-[var(--pd-text-3)]">Premium Planning</small>
        </span>
      </Link>

      <nav
        className="-mx-1 mt-6 grid min-h-0 flex-1 content-start gap-0.5 overflow-y-auto px-1"
        aria-label="Menu dashboard"
      >
        {navItems.map(({ label, icon: Icon, href, section }) => {
          const active = section === activeSection;
          return (
            <Link
              href={href}
              key={label}
              aria-current={active ? "page" : undefined}
              onClick={() => {
                setMenuOpen(false);
                setPlannerOpen(false);
              }}
              className={`${sideLink} ${
                active
                  ? "bg-[var(--pd-ink)] text-white"
                  : "text-[var(--pd-text-2)] hover:bg-white hover:text-[var(--pd-text)]"
              }`}
            >
              <Icon size={18} strokeWidth={1.75} aria-hidden="true" />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-4 grid gap-0.5 border-t border-[var(--pd-line)] pt-3">
        <Link
          href="/how-it-works"
          className={`${sideLink} text-[var(--pd-text-2)] hover:bg-white hover:text-[var(--pd-text)]`}
        >
          <Store size={18} strokeWidth={1.75} aria-hidden="true" />
          Cara Kerja
        </Link>
        <Link
          href="/dashboard/profil"
          className={`${sideLink} text-[var(--pd-text-2)] hover:bg-white hover:text-[var(--pd-text)]`}
        >
          <Contact size={18} strokeWidth={1.75} aria-hidden="true" />
          Profil
        </Link>
      </div>
      <button
        type="button"
        onClick={() => {
          setMenuOpen(false);
          setPlannerOpen(true);
        }}
        className={`mt-3 flex h-12 items-center justify-center gap-2 rounded-full bg-[var(--pd-ink)] text-[13px] font-semibold text-white transition-opacity hover:opacity-90 ${focusRing}`}
      >
        <span className="text-[17px] leading-none">+</span>
        New Event
      </button>
    </aside>
  );

  return (
    <main
      style={pdTokens}
      className="min-h-screen bg-[var(--pd-canvas)] font-eohub text-[var(--pd-text)]"
    >
      <aside className="fixed bottom-0 left-0 top-0 z-30 hidden w-[240px] border-r border-[var(--pd-line)] bg-[var(--pd-canvas)] p-5 min-[901px]:block">
        {sidebar}
      </aside>

      {menuOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 min-[901px]:hidden">
          <aside className="flex h-full w-[280px] flex-col bg-[var(--pd-canvas)] p-5 shadow-2xl">
            <div className="mb-4 flex justify-end">
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                className={`grid size-10 place-items-center rounded-full border border-[var(--pd-line)] bg-white ${focusRing}`}
                aria-label="Tutup menu"
              >
                <X size={18} strokeWidth={1.75} aria-hidden="true" />
              </button>
            </div>
            <div className="min-h-0 flex-1">{sidebar}</div>
          </aside>
        </div>
      )}

      <div className="min-[901px]:ml-[240px]">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-[var(--pd-line)] bg-[var(--pd-canvas)] px-4 min-[621px]:px-8">
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            className={`${iconButton} min-[901px]:hidden`}
            aria-label="Buka menu dashboard"
          >
            <Menu size={18} strokeWidth={1.75} aria-hidden="true" />
          </button>
          <h1 className="hidden text-[16px] font-semibold tracking-[-.01em] min-[621px]:block">
            {activeSection === "dashboard"
              ? "Wedding Yani & Partner"
              : dashboardSections[activeSection as DashboardSectionId].title}
          </h1>
          <div className="ml-auto flex items-center gap-2">
            <div className="relative hidden min-[621px]:block">
              <Search
                size={16}
                strokeWidth={1.75}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--pd-text-3)]"
                aria-hidden="true"
              />
              <input
                aria-label="Cari di dashboard"
                placeholder="Search..."
                className="h-10 w-[220px] rounded-full border border-[var(--pd-line)] bg-white pl-10 pr-4 text-[13px] outline-none placeholder:text-[var(--pd-text-3)] focus:border-[var(--pd-ink)]"
              />
            </div>
            <Link href="/dashboard/pesan" className={iconButton} aria-label="Pesan">
              <MessageSquare size={17} strokeWidth={1.75} aria-hidden="true" />
            </Link>
            <Link
              href="/dashboard/notifikasi"
              className={`relative ${iconButton}`}
              aria-label="Notifikasi"
            >
              <Bell size={17} strokeWidth={1.75} aria-hidden="true" />
              <span className="absolute right-2.5 top-2.5 size-2 rounded-full bg-[var(--pd-notify)] ring-2 ring-white" />
            </Link>
            <Link href="/dashboard/pengaturan" className={iconButton} aria-label="Pengaturan">
              <Settings size={17} strokeWidth={1.75} aria-hidden="true" />
            </Link>
            <Link
              href="/dashboard/profil"
              className={`grid size-10 place-items-center rounded-full bg-[var(--pd-ink)] text-[11px] font-bold text-white ${focusRing}`}
              aria-label="Profil pengguna"
            >
              {getInitials(currentUser?.username ?? "", "CL")}
            </Link>
          </div>
        </header>

        <div className="mx-auto max-w-[1120px] px-4 py-5 min-[621px]:px-7 min-[621px]:py-7">
          {plannerOpen || activeSection === "planner" ? (
            <>
              <button
                type="button"
                onClick={() => setPlannerOpen(false)}
                className="mb-4 text-[10px] font-semibold text-electric hover:text-navy"
              >
                Kembali ke dashboard
              </button>
              <EventPlannerWizard embedded />
            </>
          ) : activeSection === "dashboard" ? (
            <>
          <section className="relative min-h-[190px] overflow-hidden rounded-[16px] bg-navy text-white">
            <Image
              src="/images/landing/hero-wedding.jpg"
              alt="Persiapan wedding Yani dan Partner"
              fill
              priority
              sizes="(max-width: 900px) 100vw, 900px"
              className="object-cover opacity-55"
            />
            <div className="absolute inset-0 bg-navy/45" />
            <div className="relative z-10 flex min-h-[190px] flex-col justify-end p-5 min-[621px]:p-8">
              <p className="text-[8px] font-bold uppercase tracking-[.12em] text-[#dce6ff]">
                Upcoming Event · Yogyakarta
              </p>
              <div className="mt-2 flex items-end justify-between gap-4">
                <div>
                  <h2 className="text-[25px] font-bold leading-[1.12] tracking-[-.04em] min-[621px]:text-[38px]">
                    Wedding Yani &amp; Partner
                  </h2>
                  <p className="mt-2 flex items-center gap-2 text-[10px] text-[#d9e1ef]">
                    <CalendarDays size={13} aria-hidden="true" />
                    20 December 2026
                  </p>
                </div>
                <div className="hidden min-w-[210px] rounded-[12px] bg-white p-4 text-navy shadow-lg min-[621px]:block">
                  <p className="text-[8px] font-semibold uppercase tracking-[.12em] text-muted">
                    Countdown
                  </p>
                  <p className="mt-1 text-[24px] font-bold">
                    H-135
                  </p>
                  <p className="mt-1 text-[8px] text-[#d98e18]">
                    62% preparation
                  </p>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#dfe4ec]">
                    <div className="h-full w-[62%] rounded-full bg-gold" />
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className="mt-6">
            <h2 className="mb-3 text-[16px] font-bold">Overview</h2>
            <div className="grid gap-3 min-[621px]:grid-cols-2 min-[901px]:grid-cols-4">
              {[
                {
                  title: "Total Budget",
                  value: "Rp100.000.000",
                  note: "Package Rp98.750.000",
                  icon: WalletCards,
                  accent: false,
                },
                {
                  title: "Active Vendors",
                  value: "8",
                  note: "2 contracts pending",
                  icon: Store,
                  accent: false,
                },
                {
                  title: "Waiting Approval",
                  value: "3 Tasks",
                  note: "Needs your attention",
                  icon: CalendarCheck,
                  accent: true,
                },
                {
                  title: "Payment Status",
                  value: "20% Paid",
                  note: "Rp20.000.000",
                  icon: CircleDollarSign,
                  accent: false,
                },
              ].map(({ title, value, note, icon: Icon, accent }) => (
                <article
                  key={title}
                  className={`relative rounded-[12px] border bg-white p-4 ${
                    accent
                      ? "border-gold/70"
                      : "border-line"
                  }`}
                >
                  {accent && (
                    <span className="absolute right-0 top-0 h-full w-1 rounded-r-[12px] bg-gold" />
                  )}
                  <div className="flex items-start justify-between">
                    <span className="grid size-9 place-items-center rounded-[9px] bg-canvas text-navy">
                      <Icon size={17} aria-hidden="true" />
                    </span>
                    <MoreVertical size={15} className="text-muted" aria-hidden="true" />
                  </div>
                  <p className="mt-4 text-[9px] text-muted">{title}</p>
                  <p className={`mt-1 text-[17px] font-bold ${accent ? "text-[#bd5d31]" : "text-navy"}`}>
                    {value}
                  </p>
                  <p className="mt-1 text-[8px] text-electric">{note}</p>
                </article>
              ))}
            </div>
          </section>

          <section className="mt-5 grid gap-5 min-[901px]:grid-cols-[1fr_280px]">
            <article className="rounded-[12px] border border-line bg-white p-5">
              <div className="mb-5 flex items-center justify-between">
                <h2 className="text-[14px] font-bold">Preparation Timeline</h2>
                <button type="button" className="text-[9px] font-semibold text-electric">
                  View Full Plan
                </button>
              </div>
              <div className="border-l border-line pl-5">
                <div className="relative pb-5">
                  <span className="absolute -left-[25px] top-0 grid size-4 place-items-center rounded-full border-4 border-electric bg-white" />
                  <p className="text-[8px] text-muted">Completed · 4 August 2026</p>
                  <h3 className="mt-1 text-[11px] font-bold">Venue &amp; Core Vendors Secured</h3>
                  <p className="mt-1 text-[9px] text-muted">Venue · Catering</p>
                </div>
                <div className="relative rounded-[10px] border border-line p-4">
                  <span className="absolute -left-[29px] top-4 grid size-8 place-items-center rounded-full bg-navy text-[8px] font-bold text-white">
                    3
                  </span>
                  <p className="text-[8px] text-[#d98e18]">Current Phase · Sep–Oct 2026</p>
                  <h3 className="mt-1 text-[11px] font-bold">Design &amp; Decor Finalization</h3>
                  <p className="mt-2 text-[9px] leading-relaxed text-muted">
                    Reviewing moodboard and finalizing floral arrangements with the decorator team.
                  </p>
                </div>
                <div className="relative pt-5">
                  <span className="absolute -left-[25px] top-5 size-4 rounded-full border-2 border-line bg-white" />
                  <p className="text-[8px] text-muted">Upcoming · November 2026</p>
                  <h3 className="mt-1 text-[11px] font-bold">Guest Management &amp; Rundown</h3>
                </div>
              </div>
            </article>

            <div className="grid content-start gap-4">
              <aside className="rounded-[12px] border border-gold/60 bg-white p-4">
                <h2 className="flex items-center gap-2 text-[12px] font-bold">
                  <span className="text-gold">△</span>
                  Need Attention
                </h2>
                {[
                  "Approve Catering Menu",
                  "Sign Photography Contract",
                  "Review Pre-wedding Wardrobe",
                ].map((task, index) => (
                  <label
                    key={task}
                    className="mt-3 flex items-center gap-2 rounded-[8px] border border-line px-3 py-2.5 text-[9px] text-navy"
                  >
                    <input type="checkbox" className="size-3 accent-electric" />
                    <span>
                      {task}
                      <small className="mt-1 block text-[8px] text-muted">
                        {index === 0 ? "Due Sep 12" : index === 1 ? "Due Sep 14" : "Due Sep 15"}
                      </small>
                    </span>
                  </label>
                ))}
              </aside>

              <aside className="rounded-[12px] bg-navy p-4 text-white">
                <div className="flex items-center gap-3">
                  <span className="grid size-10 place-items-center rounded-full bg-[#dce7ff] text-[10px] font-bold text-navy">
                    BL
                  </span>
                  <div>
                    <p className="text-[10px] font-bold">Bima (Lead Planner)</p>
                    <p className="mt-0.5 text-[8px] text-[#abb8d1]">EOHub · Dedicated planner</p>
                  </div>
                </div>
                <p className="mt-4 min-h-[50px] rounded-[8px] bg-white/8 p-3 text-[9px] leading-relaxed text-[#cbd4e4]">
                  Hi Yani &amp; Partner, I reviewed the catering menu. Please review when convenient.
                </p>
                <div className="mt-3 flex gap-2">
                  <button
                    type="button"
                    className="h-9 flex-1 rounded-[8px] bg-electric text-[9px] font-semibold"
                  >
                    Message
                  </button>
                  <button
                    type="button"
                    className="grid size-9 place-items-center rounded-[8px] bg-white text-navy"
                    aria-label="Hubungi planner"
                  >
                    <ChevronRight size={14} aria-hidden="true" />
                  </button>
                </div>
              </aside>
            </div>
          </section>

          <section className="mt-5 rounded-[12px] border border-line bg-white p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-[14px] font-bold">Recent &amp; Upcoming Payments</h2>
              <MoreVertical size={15} className="text-muted" aria-hidden="true" />
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[620px] text-left text-[9px]">
                <thead className="border-b border-line text-muted">
                  <tr>
                    <th className="pb-3 font-semibold">Description</th>
                    <th className="pb-3 font-semibold">Due Date</th>
                    <th className="pb-3 font-semibold">Amount</th>
                    <th className="pb-3 font-semibold">Status</th>
                    <th className="pb-3 font-semibold">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map((payment) => (
                    <tr className="border-b border-[#f0f2f5] last:border-0" key={payment.description}>
                      <td className="py-3">
                        <span className="flex items-center gap-2">
                          <WalletCards size={13} className="text-muted" aria-hidden="true" />
                          {payment.description}
                        </span>
                      </td>
                      <td className="py-3 text-muted">{payment.date}</td>
                      <td className="py-3 font-semibold">{payment.amount}</td>
                      <td className="py-3">
                        <span
                          className={`rounded-full px-2 py-1 ${
                            payment.status === "Paid"
                              ? "bg-[#edf3ff] text-electric"
                              : "bg-[#fff4df] text-[#9a6500]"
                          }`}
                        >
                          {payment.status}
                        </span>
                      </td>
                      <td className="py-3">
                        <button type="button" className="text-electric">
                          {payment.status === "Paid" ? "Receipt" : "Pay Now"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
            </>
          ) : (
            children ?? (
              <DashboardSection
                section={activeSection as DashboardSectionId}
                user={currentUser}
                onUserUpdated={setCurrentUser}
              />
            )
          )}
        </div>
      </div>
    </main>
  );
}