"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  Bell,
  Building2,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  Clock3,
  FileText,
  FolderOpen,
  LogOut,
  Plus,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { logoutAndRedirect } from "@/components/auth/logout";
import type { AuthUserWithProfile } from "@/types/auth";

type CorporateEvent = {
  id: string;
  name: string;
  eventType: string;
  venue: string;
  startsAt: string;
  guestCount: number;
  budgetAmount: number;
  status: "PLANNED" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED";
  template?: { name: string } | null;
};

type CorporateTemplate = {
  id: string;
  name: string;
  guestRange: string;
  serviceLabel: string;
  coverImage: string;
  budgetAmount: number;
};

type CorporateTeamMember = {
  id: string;
  name: string;
  email: string;
  roleTitle: string;
  department: string;
  isActive: boolean;
};

type CorporateInvoice = {
  id: string;
  invoiceNumber: string;
  description: string;
  amount: number;
  dueAt: string;
  status: "PAID" | "OUTSTANDING" | "OVERDUE";
  event?: { name: string } | null;
};

type CorporateApproval = {
  id: string;
  title: string;
  requestedBy: string;
  dueAt: string | null;
  status: "PENDING" | "APPROVED" | "REJECTED";
  event?: { name: string } | null;
};

type CorporatePortfolioItem = {
  id: string;
  title: string;
  eventType: string;
  coverImage: string;
  summary: string;
  eventDate: string;
};

type DashboardData = {
  organization: { id: string; name: string };
  events: CorporateEvent[];
  templates: CorporateTemplate[];
  team: CorporateTeamMember[];
  invoices: CorporateInvoice[];
  approvals: CorporateApproval[];
  portfolio: CorporatePortfolioItem[];
  currentMonth: string;
  today: string;
  stats: {
    activeEvents: number;
    upcomingEvents: number;
    eventsThisYear: number;
    annualSpending: number;
    outstandingInvoices: number;
    pendingApprovals: number;
  };
};

type View = "dashboard" | "analytics" | "schedule" | "portfolio" | "templates" | "approvals" | "team";

const views: Array<{ id: View; label: string; icon: typeof Building2 }> = [
  { id: "portfolio", label: "Portfolio", icon: FolderOpen },
  { id: "templates", label: "Templates", icon: FileText },
  { id: "approvals", label: "Approvals", icon: ShieldCheck },
  { id: "team", label: "Team Management", icon: Users },
];

const currency = (amount: number) => new Intl.NumberFormat("id-ID", {
  style: "currency", currency: "IDR", maximumFractionDigits: 0,
}).format(amount);

function dateOnly(value: string) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta", year: "numeric", month: "2-digit", day: "2-digit",
  }).format(new Date(value));
}

function monthLabel(value: Date) {
  return new Intl.DateTimeFormat("id-ID", { month: "long", year: "numeric", timeZone: "UTC" }).format(value);
}

function avatarInitials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0] ?? "").join("").toUpperCase();
}

function shortName(name: string) {
  return name.length > 23 ? `${name.slice(0, 21)}…` : name;
}

function Panel({ title, children, className = "" }: { title: string; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-[12px] border border-[#e1e5eb] bg-white p-3.5 min-[900px]:p-4 ${className}`}>
      <h2 className="mb-3 text-[14px] font-semibold tracking-[-.02em]">{title}</h2>
      {children}
    </section>
  );
}

function CorporateCalendar({
  events,
  month,
  onChangeMonth,
  todayKey,
  compact = false,
}: {
  events: CorporateEvent[];
  month: Date;
  onChangeMonth: (month: Date) => void;
  todayKey: string;
  compact?: boolean;
}) {
  const year = month.getUTCFullYear();
  const monthIndex = month.getUTCMonth();
  const firstDay = new Date(Date.UTC(year, monthIndex, 1)).getUTCDay();
  const daysInMonth = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
  const previousMonthDays = new Date(Date.UTC(year, monthIndex, 0)).getUTCDate();
  const cells = Array.from({ length: Math.ceil((firstDay + daysInMonth) / 7) * 7 }, (_, index) => {
    const day = index - firstDay + 1;
    if (day < 1) return { day: previousMonthDays + day, current: false, key: `prev-${day}` };
    if (day > daysInMonth) return { day: day - daysInMonth, current: false, key: `next-${day}` };
    return { day, current: true, key: `day-${day}` };
  });
  const eventsByDate = new Map<string, CorporateEvent[]>();
  for (const event of events) {
    const key = dateOnly(event.startsAt);
    eventsByDate.set(key, [...(eventsByDate.get(key) ?? []), event]);
  }
  const calendarStart = new Date(Date.UTC(year, monthIndex, 1 - firstDay));
  return (
    <div className="overflow-hidden rounded-[9px] border border-[#e1e5eb]">
      <div className="grid grid-cols-7 border-b border-[#e1e5eb] bg-[#f1f3f6] text-center text-[8px] font-medium text-[#555d69]">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => <div key={day} className="py-2">{day}</div>)}
      </div>
      <div className="grid grid-cols-7">
        {cells.map((cell, index) => {
          const cellDate = new Date(calendarStart);
          cellDate.setUTCDate(calendarStart.getUTCDate() + index);
          const key = cellDate.toISOString().slice(0, 10);
          const dayEvents = eventsByDate.get(key) ?? [];
          const today = key === todayKey;
          return (
            <div key={cell.key} className={`${compact ? "min-h-[54px]" : "min-h-[74px]"} border-b border-r border-[#edf0f3] p-1.5 last:border-r-0 min-[900px]:p-2`}>
              <div className={`text-[9px] ${cell.current ? "text-[#313844]" : "text-[#a6acb6]"} ${today ? "font-bold text-[#0757df]" : ""}`}>
                {cell.day}
              </div>
              {dayEvents.slice(0, compact ? 1 : 2).map((event) => (
                <div key={event.id} title={event.name} className="mt-1 truncate rounded-[3px] bg-[#e6efff] px-1 py-0.5 text-[7px] font-medium text-[#0757df]">
                  {shortName(event.name)}
                </div>
              ))}
              {dayEvents.length > (compact ? 1 : 2) && <div className="mt-0.5 text-[7px] text-[#6b7280]">+{dayEvents.length - (compact ? 1 : 2)} more</div>}
            </div>
          );
        })}
      </div>
      <div className="flex items-center justify-between border-t border-[#e1e5eb] px-2.5 py-2">
        <button type="button" aria-label="Bulan sebelumnya" onClick={() => onChangeMonth(new Date(Date.UTC(year, monthIndex - 1, 1)))} className="grid size-7 place-items-center rounded-md border border-[#d6dbe3] hover:bg-[#f7f8fa]"><ChevronLeft size={14} /></button>
        <span className="text-[10px] font-semibold">{monthLabel(month)}</span>
        <button type="button" aria-label="Bulan berikutnya" onClick={() => onChangeMonth(new Date(Date.UTC(year, monthIndex + 1, 1)))} className="grid size-7 place-items-center rounded-md border border-[#d6dbe3] hover:bg-[#f7f8fa]"><ChevronRight size={14} /></button>
      </div>
    </div>
  );
}

function EventModal({
  onClose,
  onSaved,
  templates,
  initialTemplate,
}: {
  onClose: () => void;
  onSaved: () => void;
  templates: CorporateTemplate[];
  initialTemplate?: CorporateTemplate;
}) {
  const [name, setName] = useState(initialTemplate?.name ?? "");
  const [eventType, setEventType] = useState("Corporate Event");
  const [venue, setVenue] = useState("");
  const [date, setDate] = useState("");
  const [guestCount, setGuestCount] = useState(initialTemplate ? Number(initialTemplate.guestRange.match(/\d+/)?.[0] ?? 50) : 50);
  const [budgetAmount, setBudgetAmount] = useState(initialTemplate?.budgetAmount ?? 0);
  const [templateId, setTemplateId] = useState(initialTemplate?.id ?? "");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const response = await fetch("/api/corporate/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, eventType, venue, date, guestCount, budgetAmount, templateId: templateId || undefined }),
      });
      const result = await response.json();
      if (!response.ok || !result.ok) throw new Error(result.error ?? "Acara gagal disimpan.");
      onSaved();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Acara gagal disimpan.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-[#08152f]/55 p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <form onSubmit={submit} className="w-full max-w-[440px] rounded-[14px] bg-white p-5 shadow-2xl">
        <div className="mb-4 flex items-start justify-between">
          <div><h2 className="text-[17px] font-semibold">Buat Event Baru</h2><p className="mt-1 text-[10px] text-[#6e7786]">Event akan tersimpan di workspace perusahaan.</p></div>
          <button type="button" onClick={onClose} aria-label="Tutup" className="grid size-8 place-items-center rounded-md hover:bg-[#f1f3f6]"><X size={16} /></button>
        </div>
        <div className="grid gap-3">
          <label className="grid gap-1 text-[10px] font-medium">Nama Event<input required minLength={2} maxLength={120} value={name} onChange={(event) => setName(event.target.value)} className="h-9 rounded-md border border-[#d9dee6] px-3 text-[11px] outline-none focus:border-[#0757df]" placeholder="Contoh: Annual Meeting" /></label>
          <div className="grid grid-cols-2 gap-3">
            <label className="grid gap-1 text-[10px] font-medium">Jenis Event<select value={eventType} onChange={(event) => setEventType(event.target.value)} className="h-9 rounded-md border border-[#d9dee6] bg-white px-2 text-[10px]"><option>Corporate Event</option><option>Meeting</option><option>Townhall</option><option>Product Launch</option><option>Training</option><option>Gathering</option></select></label>
            <label className="grid gap-1 text-[10px] font-medium">Tanggal<input required type="date" value={date} onChange={(event) => setDate(event.target.value)} className="h-9 rounded-md border border-[#d9dee6] px-2 text-[10px]" /></label>
          </div>
          <label className="grid gap-1 text-[10px] font-medium">Venue<input required minLength={2} maxLength={180} value={venue} onChange={(event) => setVenue(event.target.value)} className="h-9 rounded-md border border-[#d9dee6] px-3 text-[11px]" placeholder="Nama lokasi" /></label>
          <div className="grid grid-cols-2 gap-3">
            <label className="grid gap-1 text-[10px] font-medium">Jumlah Peserta<input required type="number" min={1} value={guestCount} onChange={(event) => setGuestCount(Number(event.target.value))} className="h-9 rounded-md border border-[#d9dee6] px-3 text-[11px]" /></label>
            <label className="grid gap-1 text-[10px] font-medium">Anggaran (Rp)<input required type="number" min={0} value={budgetAmount} onChange={(event) => setBudgetAmount(Number(event.target.value))} className="h-9 rounded-md border border-[#d9dee6] px-3 text-[11px]" /></label>
          </div>
          {templates.length > 0 && <label className="grid gap-1 text-[10px] font-medium">Template<select value={templateId} onChange={(event) => { const selected = templates.find((item) => item.id === event.target.value); setTemplateId(event.target.value); if (selected) { setName(selected.name); setBudgetAmount(selected.budgetAmount); setGuestCount(Number(selected.guestRange.match(/\d+/)?.[0] ?? 50)); } }} className="h-9 rounded-md border border-[#d9dee6] bg-white px-2 text-[10px]"><option value="">Tanpa template</option>{templates.map((template) => <option key={template.id} value={template.id}>{template.name}</option>)}</select></label>}
          {error && <p role="alert" className="text-[10px] text-red-600">{error}</p>}
          <button disabled={saving} className="mt-1 h-10 rounded-md bg-[#0757df] text-[11px] font-semibold text-white disabled:opacity-60">{saving ? "Menyimpan…" : "Simpan Event"}</button>
        </div>
      </form>
    </div>
  );
}

function InviteModal({ onClose, onInvited }: { onClose: () => void; onInvited: () => void }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [roleTitle, setRoleTitle] = useState("Event PIC");
  const [department, setDepartment] = useState("General Affairs");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const response = await fetch("/api/corporate/team", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, roleTitle, department }),
      });
      const result = await response.json();
      if (!response.ok || !result.ok) throw new Error(result.error ?? "Undangan gagal disimpan.");
      onInvited();
    } catch (inviteError) {
      setError(inviteError instanceof Error ? inviteError.message : "Undangan gagal disimpan.");
    } finally {
      setSaving(false);
    }
  }
  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-[#08152f]/55 p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <form onSubmit={submit} className="w-full max-w-[390px] rounded-[14px] bg-white p-5 shadow-2xl">
        <div className="mb-4 flex items-start justify-between"><div><h2 className="text-[16px] font-semibold">Invite User</h2><p className="mt-1 text-[10px] text-[#6e7786]">Tambahkan anggota ke daftar tim perusahaan.</p></div><button type="button" onClick={onClose} aria-label="Tutup" className="grid size-8 place-items-center rounded-md hover:bg-[#f1f3f6]"><X size={16} /></button></div>
        <div className="grid gap-3">
          {[["Nama", name, setName], ["Email", email, setEmail], ["Role", roleTitle, setRoleTitle], ["Departemen", department, setDepartment]].map(([label, value, setValue]) => (
            <label key={String(label)} className="grid gap-1 text-[10px] font-medium">{String(label)}<input required type={label === "Email" ? "email" : "text"} value={String(value)} onChange={(event) => (setValue as (value: string) => void)(event.target.value)} className="h-9 rounded-md border border-[#d9dee6] px-3 text-[11px]" /></label>
          ))}
          {error && <p role="alert" className="text-[10px] text-red-600">{error}</p>}
          <button disabled={saving} className="h-10 rounded-md bg-[#0757df] text-[11px] font-semibold text-white disabled:opacity-60">{saving ? "Menyimpan…" : "Kirim Undangan"}</button>
        </div>
      </form>
    </div>
  );
}

export default function CorporateDashboard({ user }: { user: AuthUserWithProfile }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const routeView = searchParams.get("view") as View | null;
  const view: View = ["dashboard", "analytics", "schedule", "portfolio", "templates", "approvals", "team"].includes(routeView ?? "") ? routeView as View : "dashboard";
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [calendarMonth, setCalendarMonth] = useState<Date | null>(null);
  const [eventModal, setEventModal] = useState<CorporateTemplate | null | false>(false);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const response = await fetch("/api/corporate/dashboard", { cache: "no-store" });
      const result = await response.json();
      if (!response.ok || !result.ok) throw new Error(result.error ?? "Dashboard tidak dapat dimuat.");
      setData(result as DashboardData);
      setCalendarMonth((current) => current ?? new Date(`${result.currentMonth}-01T00:00:00Z`));
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : "Dashboard tidak dapat dimuat.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (active) void loadDashboard();
    });
    return () => { active = false; };
  }, [loadDashboard]);

  const sortedUpcoming = useMemo(() => {
    return (data?.events ?? [])
      .filter((event) => event.status !== "CANCELLED" && dateOnly(event.startsAt) >= (data?.today ?? ""))
      .sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  }, [data?.events, data?.today]);
  const month = calendarMonth ?? new Date("2026-12-01T00:00:00Z");

  function navigate(nextView: View) {
    router.push(nextView === "dashboard" ? "/dashboard" : `/dashboard?view=${nextView}`);
  }

  async function signOut() {
    setLoggingOut(true);
    await logoutAndRedirect();
    setLoggingOut(false);
  }

  const upcomingPanel = (
    <div className="flex min-h-[230px] flex-col rounded-[12px] border border-[#e1e5eb] bg-white p-3.5 min-[900px]:p-4">
      <h2 className="mb-2 text-[14px] font-semibold">Upcoming Events</h2>
      <div className="min-h-0 flex-1 divide-y divide-[#f0f2f5]">
        {sortedUpcoming.slice(0, 3).map((event) => (
          <article key={event.id} className="flex items-center gap-2.5 py-2.5 first:pt-1">
            <div className="grid min-h-9 w-8 shrink-0 place-items-center rounded-[7px] bg-[#edf3ff] text-[#0757df]">
              <span className="text-[6px] uppercase">{new Intl.DateTimeFormat("en", { timeZone: "Asia/Jakarta", month: "short" }).format(new Date(event.startsAt))}</span>
              <strong className="-mt-1 text-[10px] leading-none">{new Intl.DateTimeFormat("en", { timeZone: "Asia/Jakarta", day: "2-digit" }).format(new Date(event.startsAt))}</strong>
            </div>
            <div className="min-w-0"><p className="truncate text-[9px] font-semibold">{event.name}</p><p className="mt-0.5 flex items-center gap-1 truncate text-[7px] text-[#737c8a]"><span>⌖</span>{event.venue}</p></div>
          </article>
        ))}
        {!loading && sortedUpcoming.length === 0 && <p className="py-6 text-center text-[10px] text-[#788191]">Belum ada event mendatang.</p>}
      </div>
      <button type="button" onClick={() => navigate("schedule")} className="mt-2 h-7 rounded-[6px] border border-[#d9dee6] text-[8px] font-medium hover:bg-[#f7f8fa]">View All Schedule</button>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f7f9fb] font-eohub text-[#11151c]">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[170px] flex-col bg-[#101d3a] px-3.5 py-4 text-white min-[760px]:flex">
        <Link href="/dashboard" className="flex items-center gap-2 px-1">
          <span className="grid size-7 place-items-center rounded-[6px] bg-white text-[#0757df]"><Building2 size={15} /></span>
          <span><strong className="block text-[13px] leading-tight">Corporate Partner</strong><small className="block text-[7px] text-[#98a7c3]">Corporate Workspace</small></span>
        </Link>
        <button type="button" onClick={() => setEventModal(null)} className="mt-6 flex h-8 items-center justify-center gap-1.5 rounded-[5px] bg-[#0757df] text-[9px] font-medium text-white hover:bg-[#0648b9]"><Plus size={12} /> New Event</button>
        <nav className="mt-2 grid gap-1" aria-label="Enterprise menu">
          {views.filter(({ id }) => ["portfolio", "templates", "approvals", "team"].includes(id)).map(({ id, label, icon: Icon }) => {
            const active = view === id || (view === "dashboard" && id === "portfolio");
            return <button key={id} type="button" onClick={() => navigate(id)} className={`flex h-8 items-center gap-2 rounded-[5px] px-2.5 text-left text-[9px] ${active ? "bg-[#0757df] text-white" : "text-[#8f9cb4] hover:bg-white/5 hover:text-white"}`}><Icon size={13} />{label}</button>;
          })}
        </nav>
        <div className="mt-auto grid gap-1">
          <Link href="/how-it-works" className="flex h-8 items-center gap-2 rounded-[5px] px-2.5 text-[9px] text-[#8f9cb4] hover:bg-white/5 hover:text-white"><CircleHelp size={13} />Support</Link>
          <button type="button" disabled={loggingOut} onClick={() => void signOut()} className="flex h-8 items-center gap-2 rounded-[5px] px-2.5 text-left text-[9px] text-[#8f9cb4] hover:bg-white/5 hover:text-white"><LogOut size={13} />{loggingOut ? "Signing Out…" : "Sign Out"}</button>
        </div>
      </aside>

      <div className="min-[760px]:ml-[170px]">
        <header className="sticky top-0 z-20 flex h-[54px] items-center gap-5 border-b border-[#e6e9ee] bg-white px-4 min-[900px]:px-6">
          <Link href="/dashboard" className="text-[14px] font-semibold tracking-[-.03em]">EOHub</Link>
          <nav className="absolute left-1/2 flex h-full -translate-x-1/2 items-center gap-4 min-[900px]:gap-5" aria-label="Dashboard navigation">
            {(["dashboard", "analytics", "schedule"] as View[]).map((id) => (
              <button key={id} type="button" onClick={() => navigate(id)} className={`h-full border-b-2 px-0.5 text-[9px] capitalize ${view === id ? "border-[#0757df] font-semibold text-[#0757df]" : "border-transparent text-[#434a56] hover:text-[#0757df]"}`}>{id === "dashboard" ? "Dashboard" : id === "schedule" ? "Schedule" : "Analytics"}</button>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2.5">
            <button type="button" aria-label="Notifications" className="grid size-7 place-items-center rounded-md hover:bg-[#f2f4f7]"><Bell size={14} /></button>
            <button type="button" aria-label="Settings" className="grid size-7 place-items-center rounded-md hover:bg-[#f2f4f7]"><span className="text-[13px]">⚙</span></button>
            <Link href="/how-it-works" aria-label="Help" className="grid size-7 place-items-center rounded-md hover:bg-[#f2f4f7]"><CircleHelp size={14} /></Link>
            <span title={user.username} className="grid size-7 place-items-center rounded-full bg-[#dfe8f9] text-[9px] font-bold text-[#233858]">{avatarInitials(user.username)}</span>
          </div>
        </header>

        <main className="mx-auto min-h-[calc(100vh-54px)] max-w-[1200px] px-4 py-5 min-[900px]:px-6 min-[1100px]:px-7">
          {view === "dashboard" && (
            <>
              {loadError && <div role="alert" className="mb-4 flex items-center justify-between rounded-md border border-[#f1c1bc] bg-white px-3 py-2 text-[10px] text-[#a12b20]">{loadError}<button onClick={() => void loadDashboard()} className="font-semibold underline">Coba lagi</button></div>}
              <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
                <div><h1 className="text-[25px] font-semibold leading-tight tracking-[-.04em] min-[900px]:text-[29px]">Welcome, {data?.organization.name ?? "Enterprise Hub"}</h1><p className="mt-1 text-[10px] text-[#687181]">Here is an overview of your corporate events and expenditures.</p></div>
                <button type="button" onClick={() => setEventModal(null)} className="flex h-8 items-center gap-1.5 rounded-[6px] bg-[#0757df] px-3.5 text-[9px] font-medium text-white hover:bg-[#0648b9]"><Plus size={12} /> Buat Event Baru</button>
              </div>
              <section className="grid gap-2.5 min-[560px]:grid-cols-2 min-[900px]:grid-cols-4">
                {[
                  { label: "ACTIVE EVENTS", value: data?.stats.activeEvents ?? 0, icon: CalendarDays, color: "blue" },
                  { label: "UPCOMING", value: data?.stats.upcomingEvents ?? 0, icon: Clock3, color: "amber" },
                  { label: "EVENTS THIS YEAR", value: data?.stats.eventsThisYear ?? 0, icon: CalendarDays, color: "gray" },
                ].map(({ label, value, icon: Icon, color }) => <article key={label} className="min-h-[86px] rounded-[10px] border border-[#e1e5eb] bg-white p-3.5"><span className={`grid size-7 place-items-center rounded-full ${color === "blue" ? "bg-[#eaf0ff] text-[#0757df]" : color === "amber" ? "bg-[#fff3df] text-[#f0a522]" : "bg-[#f1f2f3] text-[#20242b]"}`}><Icon size={13} /></span><p className="mt-2 text-[7px] font-medium tracking-[.04em] text-[#596273]">{label}</p><p className="mt-0.5 text-[14px] font-semibold">{loading ? "—" : value}</p></article>)}
                <article className="relative min-h-[86px] rounded-[12px] border-2 border-[#0757df] bg-white px-3.5 py-3"><p className="text-[7px] tracking-[.04em] text-[#596273]">ANNUAL EVENT SPENDING</p><p className="mt-0.5 text-[19px] font-semibold leading-tight">{loading ? "—" : currency(data?.stats.annualSpending ?? 0)}</p><div className="mt-2 flex items-center justify-between border-t border-[#edf0f3] pt-1.5"><span className="text-[8px]">Outstanding Invoice:</span><strong className="text-[12px] text-[#d72e2e]">{loading ? "—" : currency(data?.stats.outstandingInvoices ?? 0)}</strong></div><span className="pointer-events-none absolute bottom-4 right-3 text-[34px] leading-none text-[#f0f1f3]">▱</span></article>
              </section>
              <section className="mt-4 grid gap-3 min-[900px]:grid-cols-[minmax(0,1fr)_170px] min-[1100px]:grid-cols-[minmax(0,1fr)_170px]">
                <Panel title="Corporate Calendar"><CorporateCalendar events={data?.events ?? []} month={month} onChangeMonth={setCalendarMonth} todayKey={data?.today ?? ""} compact /></Panel>
                {upcomingPanel}
              </section>
              <section className="mt-14 min-[900px]:mt-16">
                <div className="mb-3"><h2 className="text-[15px] font-semibold">Event Templates</h2><p className="mt-1 text-[9px] text-[#687181]">Reuse preferred settings for recurring corporate events.</p></div>
                <div className="grid gap-2.5 min-[560px]:grid-cols-2 min-[900px]:grid-cols-4">
                  {(data?.templates ?? []).slice(0, 4).map((template) => <article key={template.id} className="overflow-hidden rounded-[11px] border border-[#e1e5eb] bg-white">
                    <div className="relative h-[74px] bg-cover bg-center" style={{ backgroundImage: `linear-gradient(0deg,rgba(0,0,0,.65),transparent 80%),url("${template.coverImage}")` }}><h3 className="absolute bottom-2 left-2 right-2 truncate text-[9px] font-semibold text-white">{template.name}</h3></div>
                    <div className="px-2.5 py-2"><p className="text-[7px] text-[#646d7b]">♙ {template.guestRange}</p><p className="mt-1 rounded-full bg-[#f1f2f4] px-2 py-1 text-[7px] text-[#646d7b]">{template.serviceLabel}</p><p className="mt-1.5 text-[7px] text-[#646d7b]">Budget: {currency(template.budgetAmount)}</p><button type="button" onClick={() => setEventModal(template)} className="mt-2 flex w-full items-center justify-center gap-1 border-t border-[#edf0f3] pt-2 text-[8px] font-medium text-[#0757df]"><ArrowLeft size={11} /> Book Again</button></div>
                  </article>)}
                  {!loading && !data?.templates.length && <p className="col-span-full rounded-lg border border-dashed border-[#d5dae2] bg-white p-6 text-center text-[10px] text-[#788191]">Belum ada template event.</p>}
                </div>
              </section>
              <TeamPanel members={data?.team ?? []} onInvite={() => setInviteOpen(true)} />
            </>
          )}
        </main>
      </div>

      {eventModal !== false && <EventModal templates={data?.templates ?? []} initialTemplate={eventModal ?? undefined} onClose={() => setEventModal(false)} onSaved={() => { setEventModal(false); void loadDashboard(); }} />}
      {inviteOpen && <InviteModal onClose={() => setInviteOpen(false)} onInvited={() => { setInviteOpen(false); void loadDashboard(); }} />}
    </div>
  );
}

function TeamPanel({ members, onInvite, expanded = false }: { members: CorporateTeamMember[]; onInvite: () => void; expanded?: boolean }) {
  return (
    <section className={`${expanded ? "mt-0" : "mt-14 min-[900px]:mt-16"} overflow-hidden rounded-[12px] border border-[#e1e5eb] bg-white`}>
      <div className="flex items-center justify-between border-b border-[#edf0f3] px-3.5 py-3.5"><div><h2 className="text-[14px] font-semibold">Team Management</h2><p className="mt-0.5 text-[8px] text-[#687181]">Manage roles and permissions for your corporate account.</p></div><button type="button" onClick={onInvite} className="flex h-7 items-center gap-1 rounded-[5px] border border-[#d9dee6] px-2.5 text-[8px] font-medium hover:bg-[#f7f8fa]"><Users size={11} /> Invite User</button></div>
      <div className="overflow-x-auto"><table className="w-full min-w-[560px] text-left text-[8px]"><thead className="bg-[#f1f3f6] text-[#454c58]"><tr><th className="px-3.5 py-2 font-medium">User</th><th className="px-3.5 py-2 font-medium">Role</th><th className="px-3.5 py-2 font-medium">Department</th><th className="px-3.5 py-2 font-medium">Actions</th></tr></thead><tbody>{members.map((member, index) => <tr key={member.id} className="border-t border-[#edf0f3]"><td className="px-3.5 py-2.5"><div className="flex items-center gap-2"><span className={`grid size-6 place-items-center rounded-full text-[7px] font-semibold ${index % 2 === 1 ? "bg-[#fff3df] text-[#b57808]" : "bg-[#e9eaec] text-[#333943]"}`}>{avatarInitials(member.name)}</span><span><strong className="block text-[9px] font-medium">{member.name}</strong><small className="text-[7px] text-[#687181]">{member.email}</small></span></div></td><td className="px-3.5 py-2.5"><span className="rounded-full bg-[#eaf0ff] px-2 py-1 text-[7px] text-[#0757df]">{member.roleTitle}{!member.isActive ? " · Invited" : ""}</span></td><td className="px-3.5 py-2.5 text-[#596273]">{member.department}</td><td className="px-3.5 py-2.5"><span className="text-[12px] text-[#596273]">⋮</span></td></tr>)}</tbody></table></div>
      {!members.length && <p className="p-6 text-center text-[10px] text-[#788191]">No team members yet.</p>}
    </section>
  );
}

