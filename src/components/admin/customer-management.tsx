"use client";

import Link from "next/link";
import { useMemo, useState, type FormEvent } from "react";
import { Download, Filter, Plus, Search, UsersRound } from "lucide-react";
import {
  corporateClients as initialCorporateClients,
  formatRupiah,
  personalClients as initialPersonalClients,
  type ClientStatus,
  type CorporateClient,
  type PersonalClient,
} from "./customer-data";

type View = "personal" | "corporate";
type StatusFilter = "Semua" | ClientStatus;

const statusStyles: Record<ClientStatus, string> = {
  Aktif: "bg-[#e7f5ec] text-[#247747]",
  Menunggu: "bg-[#fff1d6] text-[#875a00]",
  Nonaktif: "bg-[#eceef0] text-muted",
};

const statusLabels: Record<ClientStatus, string> = {
  Aktif: "Active",
  Menunggu: "Pending",
  Nonaktif: "Inactive",
};

function StatusBadge({ status }: { status: ClientStatus }) {
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[status]}`}
    >
      {statusLabels[status]}
    </span>
  );
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function csvCell(value: string | number) {
  const text = String(value);
  const safeText = /^[=+\-@]/.test(text) ? `'${text}` : text;
  return `"${safeText.replaceAll('"', '""')}"`;
}

function downloadCorporateCsv(clients: CorporateClient[]) {
  const rows = [
    [
      "Company",
      "Industry",
      "PIC",
      "Active events",
      "Annual spending",
      "Contract",
      "Account manager",
      "Status",
    ],
    ...clients.map((client) => [
      client.company,
      client.industry,
      client.pic,
      client.activeEvents,
      client.annualSpending,
      client.contract,
      client.accountManager,
      client.status,
    ]),
  ];
  const csv = rows.map((row) => row.map(csvCell).join(",")).join("\r\n");
  const url = URL.createObjectURL(
    new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = "corporate-partners-eohub.csv";
  link.click();
  URL.revokeObjectURL(url);
}

export default function CustomerManagement({ view }: { view: View }) {
  const [personal, setPersonal] = useState(initialPersonalClients);
  const [corporate, setCorporate] = useState(initialCorporateClients);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("Semua");
  const [eventFilter, setEventFilter] = useState("Semua");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogError, setDialogError] = useState("");
  const [notice, setNotice] = useState("");

  const filteredPersonal = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase("id-ID");
    return personal.filter((client) => {
      const matchesQuery =
        !normalizedQuery ||
        `${client.name} ${client.email} ${client.phone}`
          .toLocaleLowerCase("id-ID")
          .includes(normalizedQuery);
      const matchesStatus =
        statusFilter === "Semua" || client.status === statusFilter;
      const matchesEvent =
        eventFilter === "Semua" || client.eventType === eventFilter;
      return matchesQuery && matchesStatus && matchesEvent;
    });
  }, [eventFilter, personal, query, statusFilter]);

  const filteredCorporate = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase("id-ID");
    return corporate.filter((client) => {
      const matchesQuery =
        !normalizedQuery ||
        `${client.company} ${client.industry} ${client.pic} ${client.accountManager}`
          .toLocaleLowerCase("id-ID")
          .includes(normalizedQuery);
      const matchesStatus =
        statusFilter === "Semua" || client.status === statusFilter;
      return matchesQuery && matchesStatus;
    });
  }, [corporate, query, statusFilter]);

  function addClient(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name") ?? "").trim();
    if (!name) {
      setDialogError("Name is required.");
      return;
    }

    if (view === "personal") {
      const nextClient: PersonalClient = {
        id: `personal-${Date.now()}`,
        name,
        email: String(formData.get("email") ?? "").trim(),
        phone: String(formData.get("phone") ?? "").trim() || "Belum ditambahkan",
        events: 0,
        lifetimeValue: 0,
        lastEvent: "—",
        status: "Menunggu",
        eventType: "Korporat",
      };
      setPersonal((clients) => [nextClient, ...clients]);
    } else {
      const company: CorporateClient = {
        ...initialCorporateClients[0],
        id: `company-${Date.now()}`,
        company: name,
        industry: String(formData.get("industry") ?? "").trim() || "Belum ditentukan",
        pic: String(formData.get("pic") ?? "").trim() || "Belum ditentukan",
        activeEvents: 0,
        annualSpending: 0,
        contract: "Menunggu",
        accountManager: "Belum ditentukan",
        status: "Menunggu",
      };
      setCorporate((clients) => [company, ...clients]);
    }

    setDialogOpen(false);
    setDialogError("");
    setQuery("");
    setStatusFilter("Semua");
    setNotice(
      `${view === "personal" ? "Client" : "Company"} added temporarily. Demo data is not saved to the database.`,
    );
  }

  const title = view === "personal" ? "Customers" : "Customer Management";
  const subtitle =
    view === "personal"
      ? "Manage personal clients and corporate accounts."
      : "Manage corporate partners, events, and contracts.";

  return (
    <section className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[#191c1e] md:text-4xl">
            {title}
          </h1>
          <p className="mt-2 text-sm text-muted md:text-base">{subtitle}</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setDialogError("");
            setDialogOpen(true);
          }}
          className="inline-flex items-center justify-center gap-2 self-start rounded-xl bg-[#0e1b35] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#24375d] sm:self-auto"
        >
          <Plus size={18} aria-hidden="true" />
          {view === "personal" ? "Add Client" : "Add Company"}
        </button>
      </div>

      <nav
        aria-label="Customer type"
        className="flex gap-7 border-b border-[#c5c6ce]"
      >
        <Link
          href="/admin/customers"
          aria-current={view === "personal" ? "page" : undefined}
          className={`border-b-2 px-1 py-3 text-sm font-semibold transition-colors ${
            view === "personal"
              ? "border-electric text-electric"
              : "border-transparent text-muted hover:text-electric"
          }`}
        >
          Personal Clients
        </Link>
        <Link
          href="/admin/customers/corporate"
          aria-current={view === "corporate" ? "page" : undefined}
          className={`border-b-2 px-1 py-3 text-sm font-semibold transition-colors ${
            view === "corporate"
              ? "border-electric text-electric"
              : "border-transparent text-muted hover:text-electric"
          }`}
        >
          Corporate Partners
        </Link>
      </nav>

      {notice && (
        <div
          role="status"
          className="flex items-start justify-between gap-4 rounded-xl border border-[#b8dfc7] bg-[#edf8f1] px-4 py-3 text-sm text-[#247747]"
        >
          <span>{notice}</span>
          <button
            type="button"
            className="font-semibold underline underline-offset-2"
            onClick={() => setNotice("")}
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-4 sm:flex-row sm:items-center">
        <label className="relative min-w-0 flex-1">
          <span className="sr-only">
            {view === "personal" ? "Search clients" : "Search companies"}
          </span>
          <Search
            size={18}
            aria-hidden="true"
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[#75777e]"
          />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={
              view === "personal"
                ? "Search clients..."
                : "Search companies, PIC, or account manager..."
            }
            className="h-11 w-full rounded-xl border border-transparent bg-[#f2f4f6] pl-10 pr-4 text-sm outline-none transition focus:border-electric focus:bg-white focus:ring-2 focus:ring-electric/15"
          />
        </label>

        <label className="flex items-center gap-2 rounded-xl border border-line px-3">
          <Filter size={16} aria-hidden="true" className="text-muted" />
          <span className="sr-only">Filter status</span>
          <select
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(event.target.value as StatusFilter)
            }
            className="h-11 min-w-32 border-0 bg-transparent pr-7 text-sm text-[#191c1e] outline-none focus:ring-0"
          >
            <option value="Semua">All statuses</option>
            <option value="Aktif">Active</option>
            <option value="Menunggu">Pending</option>
            <option value="Nonaktif">Inactive</option>
          </select>
        </label>

        {view === "personal" ? (
          <label className="rounded-xl border border-line px-3">
            <span className="sr-only">Filter event type</span>
            <select
              value={eventFilter}
              onChange={(event) => setEventFilter(event.target.value)}
              className="h-11 min-w-36 border-0 bg-transparent pr-7 text-sm text-[#191c1e] outline-none focus:ring-0"
            >
              <option value="Semua">All event types</option>
              <option value="Pernikahan">Wedding</option>
              <option value="Korporat">Corporate</option>
            </select>
          </label>
        ) : (
          <button
            type="button"
            onClick={() => downloadCorporateCsv(filteredCorporate)}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-line px-4 text-sm font-semibold text-[#0e1b35] transition-colors hover:bg-[#f2f4f6]"
          >
            <Download size={17} aria-hidden="true" />
            Export CSV
          </button>
        )}
      </div>

      {view === "personal" ? (
        <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-225 text-left">
              <thead className="bg-[#f2f4f6]">
                <tr className="text-xs font-semibold uppercase tracking-wide text-muted">
                  <th scope="col" className="px-5 py-4">Client</th>
                  <th scope="col" className="px-5 py-4">Contact</th>
                  <th scope="col" className="px-5 py-4">Events</th>
                  <th scope="col" className="px-5 py-4">Lifetime value</th>
                  <th scope="col" className="px-5 py-4">Last event</th>
                  <th scope="col" className="px-5 py-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e6e8ea]">
                {filteredPersonal.map((client) => (
                  <tr key={client.id} className="transition-colors hover:bg-canvas">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#dbe1ff] text-xs font-bold text-[#003ea7]">
                          {initials(client.name)}
                        </span>
                        <span className="font-semibold text-[#191c1e]">
                          {client.name}
                        </span>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <span className="block text-sm text-[#191c1e]">{client.email}</span>
                      <span className="mt-1 block text-xs text-[#75777e]">{client.phone}</span>
                    </td>
                    <td className="px-5 py-4 text-sm">{client.events}</td>
                    <td className="px-5 py-4 text-sm font-semibold">
                      {formatRupiah(client.lifetimeValue)}
                    </td>
                    <td className="px-5 py-4 text-sm text-muted">{client.lastEvent}</td>
                    <td className="px-5 py-4"><StatusBadge status={client.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <TableFooter count={filteredPersonal.length} label="clients" />
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-275 text-left">
              <thead className="bg-[#f2f4f6]">
                <tr className="text-xs font-semibold uppercase tracking-wide text-muted">
                  <th scope="col" className="px-5 py-4">Company</th>
                  <th scope="col" className="px-5 py-4">Industry</th>
                  <th scope="col" className="px-5 py-4">PIC</th>
                  <th scope="col" className="px-5 py-4">Active events</th>
                  <th scope="col" className="px-5 py-4">Annual spending</th>
                  <th scope="col" className="px-5 py-4">Contract</th>
                  <th scope="col" className="px-5 py-4">Account manager</th>
                  <th scope="col" className="px-5 py-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e6e8ea]">
                {filteredCorporate.map((client) => {
                  const companyCell = (
                    <span className="flex items-center gap-3">
                      <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-[#e6e8ea] text-sm font-bold text-[#0e1b35]">
                        {initials(client.company).slice(0, 1)}
                      </span>
                      <span className="max-w-40 font-semibold text-[#191c1e]">
                        {client.company}
                      </span>
                    </span>
                  );
                  return (
                    <tr key={client.id} className="transition-colors hover:bg-canvas">
                      <td className="px-5 py-4">
                        {initialCorporateClients.some((item) => item.id === client.id) ? (
                          <Link
                            href={`/admin/customers/corporate/${client.id}`}
                            className="rounded-md focus-visible:outline-2 focus-visible:outline-electric"
                          >
                            {companyCell}
                          </Link>
                        ) : (
                          companyCell
                        )}
                      </td>
                      <td className="px-5 py-4 text-sm text-muted">{client.industry}</td>
                      <td className="px-5 py-4 text-sm">{client.pic}</td>
                      <td className="px-5 py-4 text-sm">{client.activeEvents}</td>
                      <td className="px-5 py-4 text-sm font-semibold">
                        {formatRupiah(client.annualSpending)}
                      </td>
                      <td className="px-5 py-4 text-sm">{client.contract}</td>
                      <td className="px-5 py-4 text-sm">{client.accountManager}</td>
                      <td className="px-5 py-4"><StatusBadge status={client.status} /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <TableFooter count={filteredCorporate.length} label="companies" />
        </div>
      )}

      {(view === "personal" ? filteredPersonal.length : filteredCorporate.length) === 0 && (
        <div className="rounded-2xl border border-dashed border-[#c5c6ce] bg-white px-6 py-12 text-center">
          <UsersRound className="mx-auto mb-3 text-[#75777e]" size={28} aria-hidden="true" />
          <h2 className="font-semibold text-[#191c1e]">No matching records</h2>
          <p className="mt-1 text-sm text-muted">
            Try changing your search or filters.
          </p>
        </div>
      )}

      {dialogOpen && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-navy/50 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setDialogOpen(false);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-client-title"
            className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="mb-5">
              <h2 id="add-client-title" className="text-xl font-bold text-[#0e1b35]">
                {view === "personal" ? "Add Personal Client" : "Add Company"}
              </h2>
              <p className="mt-1 text-sm text-muted">
                This entry is temporary and will not be saved to the database.
              </p>
            </div>
            <form onSubmit={addClient} className="space-y-4">
              <label className="block space-y-1.5 text-sm font-semibold text-[#45464d]">
                {view === "personal" ? "Client name" : "Company name"}
                <input
                  name="name"
                  required
                  autoFocus
                  className="h-11 w-full rounded-xl border border-line px-3 font-normal outline-none focus:border-electric focus:ring-2 focus:ring-electric/15"
                />
              </label>
              {view === "personal" ? (
                <>
                  <label className="block space-y-1.5 text-sm font-semibold text-[#45464d]">
                    Email
                    <input
                      name="email"
                      type="email"
                      required
                      className="h-11 w-full rounded-xl border border-line px-3 font-normal outline-none focus:border-electric focus:ring-2 focus:ring-electric/15"
                    />
                  </label>
                  <label className="block space-y-1.5 text-sm font-semibold text-[#45464d]">
                    Phone number
                    <input
                      name="phone"
                      type="tel"
                      className="h-11 w-full rounded-xl border border-line px-3 font-normal outline-none focus:border-electric focus:ring-2 focus:ring-electric/15"
                    />
                  </label>
                </>
              ) : (
                <>
                  <label className="block space-y-1.5 text-sm font-semibold text-[#45464d]">
                    Industry
                    <input
                      name="industry"
                      className="h-11 w-full rounded-xl border border-line px-3 font-normal outline-none focus:border-electric focus:ring-2 focus:ring-electric/15"
                    />
                  </label>
                  <label className="block space-y-1.5 text-sm font-semibold text-[#45464d]">
                    PIC
                    <input
                      name="pic"
                      className="h-11 w-full rounded-xl border border-line px-3 font-normal outline-none focus:border-electric focus:ring-2 focus:ring-electric/15"
                    />
                  </label>
                </>
              )}
              {dialogError && (
                <p role="alert" className="text-sm font-medium text-[#ba1a1a]">
                  {dialogError}
                </p>
              )}
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setDialogOpen(false)}
                  className="rounded-xl border border-line px-4 py-2.5 text-sm font-semibold text-[#45464d] hover:bg-canvas"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-electric px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#003ea7]"
                >
                  Add
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </section>
  );
}

function TableFooter({ count, label }: { count: number; label: string }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#e6e8ea] px-5 py-4 text-sm text-muted">
      <span>
        {count > 0
          ? `Showing 1–${count} of ${count} ${label}`
          : `No ${label} to show`}
      </span>
      <span className="text-xs">Demo preview</span>
    </div>
  );
}
