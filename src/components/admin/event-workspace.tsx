"use client";

import Link from "next/link";
import { useState } from "react";
import {
  AlertTriangle,
  CalendarDays,
  CheckCircle2,
  Circle,
  Clock3,
  FileText,
  Flag,
  MapPin,
  PackageCheck,
  ShieldCheck,
  Sparkles,
  UsersRound,
  WalletCards,
  type LucideIcon,
} from "lucide-react";

type EventTab = "overview" | "tasks" | "issues";
type TaskStatus = "To Do" | "In Progress" | "Under Review";

const milestones = [
  { title: "Booking Confirmed", detail: "Contract signed and initial deposit received.", state: "complete" },
  { title: "Concept Finalization", detail: "Theme, moodboard, and general rundown approved.", state: "complete" },
  { title: "Vendor Sourcing", detail: "All primary vendors selected and contracted.", state: "complete" },
  { title: "Final Payment & Logistics", detail: "Confirm final payment and load-in schedules.", state: "progress" },
  { title: "Event Execution", detail: "On-site management and post-event teardown.", state: "waiting" },
] as const;

const tasks: { title: string; category: string; due: string; status: TaskStatus }[] = [
  { title: "Finalize sound system specs", category: "LOGISTICS", due: "Oct 25", status: "To Do" },
  { title: "Send invitation links to VIPs", category: "COMMS", due: "Oct 27", status: "To Do" },
  { title: "Review vendor insurance documents", category: "LEGAL", due: "Oct 28", status: "To Do" },
  { title: "Design deco floor plan", category: "DESIGN", due: "Today", status: "In Progress" },
  { title: "Coordinate catering tasting", category: "LOGISTICS", due: "Oct 27", status: "In Progress" },
  { title: "Draft event rundown", category: "OPERATIONS", due: "Oct 30", status: "In Progress" },
  { title: "Client approval for LED content", category: "DESIGN", due: "Nov 02", status: "Under Review" },
  { title: "Contract review for entertainment", category: "LEGAL", due: "Nov 05", status: "Under Review" },
];

const readinessItems = [
  { title: "Venue Access & Loading", state: "complete" },
  { title: "Technical Setup (Sound/LED)", state: "progress" },
  { title: "Catering Arrival & Prep", state: "waiting" },
  { title: "Guest Registration Desk", state: "waiting" },
  { title: "Staff Briefing", state: "progress" },
] as const;

const eventIssues = [
  {
    title: "Vendor Delay",
    detail: "Deco truck stuck in traffic",
    impact: "Impact: Main hall setup delayed by 45 minutes.",
    priority: "Critical",
  },
  {
    title: "Missing LED Adapter",
    detail: "Assigned to AV team. Runner dispatched.",
    impact: "",
    priority: "Attention Needed",
  },
  {
    title: "Client late for final walkthrough",
    detail: "Adjusting rundown schedule to accommodate.",
    impact: "",
    priority: "Attention Needed",
  },
] as const;

const taskColumns: TaskStatus[] = ["To Do", "In Progress", "Under Review"];

const categoryStyles: Record<string, string> = {
  LOGISTICS: "bg-[#fff1d6] text-[#875a00]",
  COMMS: "bg-[#eef0f3] text-[#45464d]",
  LEGAL: "bg-[#eef0f3] text-[#45464d]",
  DESIGN: "bg-[#e9edff] text-[#3659b5]",
  OPERATIONS: "bg-[#e7f5ec] text-[#247747]",
};

export default function EventWorkspace() {
  const [activeTab, setActiveTab] = useState<EventTab>("overview");

  return (
    <section className="space-y-5">
      <header className="rounded-2xl border border-line bg-white p-5 shadow-sm md:p-6">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div className="min-w-0">
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#e7f5ec] px-2.5 py-1 text-[11px] font-semibold text-[#247747]">
                On Track
              </span>
              <span className="rounded-full bg-canvas px-2.5 py-1 text-[11px] font-medium text-muted">
                Corporate · Demo preview
              </span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-navy md:text-3xl">
              TechCorp Annual Gala 2024
            </h1>
            <p className="mt-1 text-sm text-muted">
              Event operations workspace · EVT-2024-089
            </p>
            <div className="mt-4 grid gap-x-8 gap-y-3 text-sm sm:grid-cols-2 xl:grid-cols-4">
              <EventDetail icon={UsersRound} label="Client" value="TechCorp Global" />
              <EventDetail icon={CalendarDays} label="Date" value="Dec 15, 2024" />
              <EventDetail icon={MapPin} label="Location" value="Ritz Carlton Mega Kuningan" />
              <EventDetail icon={ShieldCheck} label="Project manager" value="Sarah Jenkins" />
            </div>
          </div>
          <div className="w-full rounded-xl border border-line bg-canvas p-4 lg:max-w-56">
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs font-medium text-muted">Overall progress</p>
              <span className="text-xl font-bold text-electric">68%</span>
            </div>
            <div
              className="mt-3 h-2 overflow-hidden rounded-full bg-[#e1e5eb]"
              role="img"
              aria-label="Overall event progress: 68 percent"
            >
              <div className="h-full w-[68%] rounded-full bg-electric" />
            </div>
            <p className="mt-2 text-[11px] text-muted">Demo progress indicator</p>
          </div>
        </div>
      </header>

      <nav
        aria-label="Event workspace"
        className="flex items-center gap-1 overflow-x-auto border-b border-line"
      >
        {([
          ["overview", "Overview"],
          ["tasks", "Tasks"],
          ["issues", "Issues"],
        ] as const).map(([tab, label]) => (
          <button
            key={tab}
            type="button"
            aria-pressed={activeTab === tab}
            onClick={() => setActiveTab(tab)}
            className={`shrink-0 border-b-2 px-4 py-3 text-sm font-semibold transition-colors ${
              activeTab === tab
                ? "border-electric text-electric"
                : "border-transparent text-muted hover:text-navy"
            }`}
          >
            {label}
          </button>
        ))}
        <Link
          href="/admin/events/gala-dinner-2024/package-builder"
          className="ml-auto inline-flex shrink-0 items-center gap-2 border-b-2 border-transparent px-3 py-3 text-sm font-semibold text-muted transition-colors hover:text-electric"
        >
          <WalletCards size={16} aria-hidden="true" />
          Budget &amp; Package Builder
        </Link>
      </nav>

      {activeTab === "overview" && <OverviewPanel />}
      {activeTab === "tasks" && <TasksPanel />}
      {activeTab === "issues" && <IssuesPanel />}
    </section>
  );
}

function EventDetail({
  icon: Icon,
  label,
  value,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-2.5">
      <Icon size={16} aria-hidden="true" className="mt-0.5 shrink-0 text-muted" />
      <div className="min-w-0">
        <p className="text-[11px] text-muted">{label}</p>
        <p className="truncate text-xs font-semibold text-[#191c1e]">{value}</p>
      </div>
    </div>
  );
}

function OverviewPanel() {
  return (
    <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1.65fr)_minmax(19rem,0.9fr)]">
      <section className="rounded-2xl border border-line bg-white p-5 shadow-sm md:p-6">
        <div className="mb-5 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-navy">Preparation Milestones</h2>
            <p className="mt-1 text-xs text-muted">Key deliverables for event day.</p>
          </div>
          <span className="rounded-full bg-canvas px-2.5 py-1 text-xs font-semibold text-muted">
            3 of 5 complete
          </span>
        </div>
        <ol className="space-y-3">
          {milestones.map((item) => (
            <li
              key={item.title}
              className="flex items-start gap-3 rounded-xl bg-[#f7f8fa] p-3.5"
            >
              <MilestoneIcon state={item.state} />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-[#191c1e]">{item.title}</h3>
                  <span
                    className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                      item.state === "complete"
                        ? "bg-[#e7f5ec] text-[#247747]"
                        : item.state === "progress"
                          ? "bg-[#e9edff] text-[#3659b5]"
                          : "bg-[#e7e8eb] text-[#5d626c]"
                    }`}
                  >
                    {item.state === "complete"
                      ? "Completed"
                      : item.state === "progress"
                        ? "In Progress"
                        : "Not Started"}
                  </span>
                </div>
                <p className="mt-1 text-xs leading-5 text-muted">
                  {item.detail}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <div className="space-y-4">
        <EventHealthCard />
        <PendingApprovalsCard />
        <VendorSummaryCard />
      </div>
    </div>
  );
}

function MilestoneIcon({ state }: { state: "complete" | "progress" | "waiting" }) {
  if (state === "complete") {
    return <CheckCircle2 size={19} aria-hidden="true" className="mt-0.5 shrink-0 text-[#27945c]" />;
  }
  if (state === "progress") {
    return <Clock3 size={19} aria-hidden="true" className="mt-0.5 shrink-0 text-electric" />;
  }
  return <Circle size={19} aria-hidden="true" className="mt-0.5 shrink-0 text-[#9ba0a8]" />;
}

function EventHealthCard() {
  const health = [
    { label: "Tasks completion", value: "42/60", percent: 70 },
    { label: "Vendors confirmed", value: "8/12", percent: 67 },
    { label: "Budget utilization", value: "60%", percent: 60 },
  ];

  return (
    <section className="rounded-2xl bg-navy p-5 text-white shadow-sm">
      <div className="flex items-center gap-2">
        <Sparkles size={16} aria-hidden="true" className="text-[#b8c7ff]" />
        <h2 className="text-sm font-bold">Event Health</h2>
        <span className="ml-auto text-[10px] text-[#bac4d8]">PREVIEW</span>
      </div>
      <div className="mt-5 space-y-4">
        {health.map((item) => (
          <div key={item.label}>
            <div className="mb-1.5 flex items-center justify-between gap-3 text-xs">
              <span className="text-[#d1d8e6]">{item.label}</span>
              <span className="font-semibold tabular-nums">{item.value}</span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-white/15">
              <div
                className="h-full rounded-full bg-[#aebfff]"
                style={{ width: `${item.percent}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function PendingApprovalsCard() {
  const approvals = [
    { title: "Gala Menu Selection", due: "Due in 2 days", late: false },
    { title: "Deco Moodboard v2", due: "Overdue by 1 day", late: true },
  ];

  return (
    <section className="rounded-2xl border border-line bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-sm font-bold text-navy">Pending Approvals</h2>
        <span className="rounded-full bg-[#fff1d6] px-2 py-0.5 text-[10px] font-semibold text-[#875a00]">
          {approvals.length}
        </span>
      </div>
      <ul className="mt-3 space-y-2">
        {approvals.map((item) => (
          <li
            key={item.title}
            className="flex items-start justify-between gap-3 rounded-lg bg-canvas px-3 py-2.5"
          >
            <span className="flex min-w-0 items-start gap-2 text-xs font-medium text-[#191c1e]">
              <FileText size={14} aria-hidden="true" className="mt-0.5 shrink-0 text-muted" />
              <span>{item.title}</span>
            </span>
            <span
              className={`shrink-0 text-[10px] font-semibold ${
                item.late ? "text-[#ba1a1a]" : "text-muted"
              }`}
            >
              {item.due}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function VendorSummaryCard() {
  const vendors = [
    { name: "Ritz Carlton", service: "Venue", status: "Confirmed", detail: "Fully paid", color: "text-[#247747]" },
    { name: "Plataran Catering", service: "Food & Beverage", status: "Partial", detail: "DP paid · balance pending", color: "text-[#875a00]" },
    { name: "Lumina Deco", service: "Decoration", status: "Pending", detail: "Awaiting invoice", color: "text-muted" },
  ];

  return (
    <section className="rounded-2xl border border-line bg-white p-5 shadow-sm">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="text-sm font-bold text-navy">Vendor Status Summary</h2>
        <span className="text-[10px] text-muted">3 vendors</span>
      </div>
      <div className="grid gap-2 sm:grid-cols-3 xl:grid-cols-1 2xl:grid-cols-3">
        {vendors.map((vendor) => (
          <article key={vendor.name} className="rounded-lg bg-canvas p-3">
            <div className="flex items-center justify-between gap-2">
              <PackageCheck size={15} aria-hidden="true" className="text-electric" />
              <span className={`text-[9px] font-bold uppercase ${vendor.color}`}>
                {vendor.status}
              </span>
            </div>
            <h3 className="mt-2 truncate text-xs font-semibold text-[#191c1e]">{vendor.name}</h3>
            <p className="truncate text-[10px] text-muted">{vendor.service}</p>
            <p className="mt-2 border-t border-line pt-2 text-[10px] text-muted">{vendor.detail}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

function TasksPanel() {
  return (
    <section aria-label="Event task board" className="grid items-start gap-4 lg:grid-cols-3">
      {taskColumns.map((column) => {
        const columnTasks = tasks.filter((task) => task.status === column);
        return (
          <section key={column} className="min-h-72 rounded-2xl bg-[#f1f3f6] p-3.5">
            <div className="mb-3 flex items-center justify-between gap-3 px-1">
              <h2 className="text-sm font-bold text-navy">{column}</h2>
              <span className="grid size-6 place-items-center rounded-full bg-white text-xs font-semibold text-muted">
                {columnTasks.length}
              </span>
            </div>
            <ul className="space-y-3">
              {columnTasks.map((task) => (
                <li key={task.title}>
                  <TaskCard task={task} />
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </section>
  );
}

function TaskCard({ task }: { task: (typeof tasks)[number] }) {
  return (
    <article className="rounded-xl border border-line bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <span className={`rounded px-2 py-1 text-[9px] font-bold tracking-wide ${categoryStyles[task.category]}`}>
          {task.category}
        </span>
        <Flag size={14} aria-hidden="true" className="text-[#b1b5bc]" />
      </div>
      <h3 className="mt-3 text-sm font-semibold leading-5 text-[#191c1e]">
        {task.title}
      </h3>
      <div className="mt-4 flex items-center justify-between border-t border-line pt-3">
        <span className="grid size-7 place-items-center rounded-full bg-[#e9edff] text-[9px] font-bold text-[#3659b5]">
          SJ
        </span>
        <span
          className={`inline-flex items-center gap-1 text-[10px] ${
            task.due === "Today" ? "font-semibold text-[#ba1a1a]" : "text-muted"
          }`}
        >
          <Clock3 size={12} aria-hidden="true" />
          {task.due}
        </span>
      </div>
    </article>
  );
}

function IssuesPanel() {
  return (
    <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1.6fr)_minmax(19rem,0.9fr)]">
      <section className="min-h-[28rem] rounded-2xl border border-line bg-white p-5 shadow-sm md:p-6">
        <div className="mb-5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={18} aria-hidden="true" className="text-electric" />
            <h2 className="text-base font-bold text-navy">Readiness Checklist</h2>
          </div>
          <span className="text-xs text-muted">Event day operations</span>
        </div>
        <ul className="space-y-2.5">
          {readinessItems.map((item) => (
            <li
              key={item.title}
              className="flex items-center justify-between gap-3 rounded-xl bg-[#f1f3f6] px-4 py-3"
            >
              <span className="flex min-w-0 items-center gap-3">
                <MilestoneIcon state={item.state} />
                <span className="truncate text-sm font-semibold text-[#191c1e]">{item.title}</span>
              </span>
              <span
                className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                  item.state === "complete"
                    ? "bg-[#e7f5ec] text-[#247747]"
                    : item.state === "progress"
                      ? "bg-[#e9edff] text-[#3659b5]"
                      : "bg-[#e7e8eb] text-[#5d626c]"
                }`}
              >
                {item.state === "complete"
                  ? "Completed"
                  : item.state === "progress"
                    ? "In Progress"
                    : "Not Started"}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-2xl border border-[#f0caca] bg-[#fffafa] p-5 shadow-sm md:p-6">
        <div className="mb-4 flex items-center justify-between gap-3 border-b border-[#f0dada] pb-4">
          <div className="flex items-center gap-2">
            <AlertTriangle size={18} aria-hidden="true" className="text-[#ba1a1a]" />
            <h2 className="text-base font-bold text-[#ba1a1a]">Active Issues</h2>
          </div>
          <span className="grid size-6 place-items-center rounded-full bg-[#ba1a1a] text-xs font-bold text-white">
            {eventIssues.length}
          </span>
        </div>
        <ul className="space-y-2.5">
          {eventIssues.map((issue) => (
            <li
              key={issue.title}
              className={`rounded-xl border-l-[3px] bg-white p-3.5 shadow-sm ${
                issue.priority === "Critical"
                  ? "border-[#ba1a1a]"
                  : "border-[#f4a32b]"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-xs font-bold leading-4 text-[#191c1e]">{issue.title}</h3>
                <span
                  className={`shrink-0 rounded px-1.5 py-1 text-[8px] font-bold uppercase ${
                    issue.priority === "Critical"
                      ? "bg-[#fde8e7] text-[#ba1a1a]"
                      : "bg-[#fff1d6] text-[#875a00]"
                  }`}
                >
                  {issue.priority}
                </span>
              </div>
              <p className="mt-2 text-[11px] leading-4 text-[#45464d]">{issue.detail}</p>
              {issue.impact && (
                <p className="mt-1.5 text-[10px] leading-4 text-muted">{issue.impact}</p>
              )}
            </li>
          ))}
        </ul>
        <p className="mt-4 rounded-lg border border-[#f0dada] bg-white px-3 py-2.5 text-center text-xs font-semibold text-muted">
          Issue data is a preview; reporting is not connected.
        </p>
      </section>
    </div>
  );
}
