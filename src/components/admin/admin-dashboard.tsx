import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  corporateClients,
  personalClients,
} from "./customer-data";
import { DashboardAnalyticsPreview } from "./analytics-dashboard";
import { initialVendors } from "./vendor-data";

const customers = [...personalClients, ...corporateClients];
const pendingCustomers = [
  ...personalClients
    .filter((customer) => customer.status === "Menunggu")
    .map((customer) => ({
      id: customer.id,
      name: customer.name,
      detail: customer.email,
      type: "Klien personal",
      href: "/admin/customers",
    })),
  ...corporateClients
    .filter((customer) => customer.status === "Menunggu")
    .map((customer) => ({
      id: customer.id,
      name: customer.company,
      detail: customer.pic,
      type: "Partner korporat",
      href: `/admin/customers/corporate/${customer.id}`,
    })),
];

const workflowSteps = [
  {
    number: "01",
    title: "Customers / Orders",
    description: "Tinjau kebutuhan pelanggan dan tindak lanjut.",
    detail: `${pendingCustomers.length} perlu ditindaklanjuti`,
    href: "/admin/customers",
  },
  {
    number: "02",
    title: "Service / Catalog",
    description: "Susun paket acara dan sesuaikan harga.",
    detail: "Lanjutkan draft Gala Dinner 2024",
    href: "/admin/events/gala-dinner-2024/package-builder",
  },
  {
    number: "03",
    title: "Partner",
    description: "Kelola vendor untuk kebutuhan acara.",
    detail: `${initialVendors.length} vendor di katalog`,
    href: "/admin/vendors",
  },
];

const summaryCards = [
  {
    label: "Total pelanggan",
    value: customers.length,
    detail: `${personalClients.length} personal · ${corporateClients.length} korporat`,
    href: "/admin/customers",
  },
  {
    label: "Perlu ditindaklanjuti",
    value: pendingCustomers.length,
    detail: "Pelanggan menunggu",
    href: "/admin/customers",
  },
  {
    label: "Vendor katalog",
    value: initialVendors.length,
    detail: "Mitra yang terdaftar",
    href: "/admin/vendors",
  },
];

export default function AdminDashboard() {
  return (
    <section className="space-y-8">
      <header className="flex flex-col justify-between gap-4 border-b border-line pb-5 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#0e1b35]">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-muted">Data contoh</p>
        </div>
        <Link
          href="/admin/analytics"
          className="inline-flex items-center gap-2 self-start rounded-lg border border-line bg-white px-3.5 py-2 text-sm font-medium text-[#0e1b35] transition-colors hover:bg-canvas sm:self-auto"
        >
          Analytics
          <ArrowRight size={15} aria-hidden="true" />
        </Link>
      </header>

      <div className="grid gap-3 sm:grid-cols-3">
        {summaryCards.map(({ label, value, detail, href }) => (
          <Link
            key={label}
            href={href}
            className="group rounded-xl border border-line bg-white p-4 transition-colors hover:border-[#c5d3ff]"
          >
            <p className="text-sm text-muted">{label}</p>
            <p className="mt-2 text-3xl font-semibold tracking-tight text-[#0e1b35]">
              {value}
            </p>
            <div className="mt-2 flex items-center justify-between gap-3 text-xs">
              <span className="text-muted">{detail}</span>
              <ArrowRight
                size={14}
                aria-hidden="true"
                className="shrink-0 text-muted transition-colors group-hover:text-electric"
              />
            </div>
          </Link>
        ))}
      </div>

      <DashboardAnalyticsPreview />

      <section aria-labelledby="workflow-title">
        <h2
          id="workflow-title"
          className="mb-3 text-base font-semibold text-[#0e1b35]"
        >
          Alur operasional
        </h2>
        <div className="grid overflow-hidden rounded-xl border border-line bg-white xl:grid-cols-3 xl:divide-x xl:divide-line">
          {workflowSteps.map(({ number, title, description, detail, href }) => (
            <Link
              key={number}
              href={href}
              className="group flex flex-col gap-2 border-b border-line p-5 transition-colors last:border-b-0 hover:bg-[#fbfcfe] xl:border-b-0"
            >
              <span className="text-xs font-medium text-muted">{number}</span>
              <h3 className="text-sm font-semibold text-[#0e1b35]">{title}</h3>
              <p className="text-sm text-muted">{description}</p>
              <span className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-electric">
                {detail}
                <ArrowRight
                  size={13}
                  aria-hidden="true"
                  className="transition-transform group-hover:translate-x-0.5"
                />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <div className="grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
        <section className="overflow-hidden rounded-xl border border-line bg-white">
          <div className="flex items-center justify-between gap-4 border-b border-line px-5 py-4">
            <h2 className="text-base font-semibold text-[#0e1b35]">
              Perlu tindak lanjut
              <span className="ml-2 text-sm font-normal text-muted">
                {pendingCustomers.length}
              </span>
            </h2>
            <Link
              href="/admin/customers"
              className="text-sm font-medium text-electric hover:underline"
            >
              Semua pelanggan
            </Link>
          </div>
          {pendingCustomers.length > 0 ? (
            <ul className="divide-y divide-line">
              {pendingCustomers.map((customer) => (
                <li key={customer.id}>
                  <Link
                    href={customer.href}
                    className="flex items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-[#fbfcfe]"
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium text-[#191c1e]">
                        {customer.name}
                      </span>
                      <span className="mt-1 block truncate text-xs text-muted">
                        {customer.type} · {customer.detail}
                      </span>
                    </span>
                    <span className="shrink-0 text-xs text-muted">
                      Menunggu
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-5 py-8 text-sm text-muted">
              Tidak ada tindak lanjut.
            </p>
          )}
        </section>

        <section className="flex flex-col justify-between rounded-xl border border-line bg-white p-5">
          <div>
            <p className="text-sm text-muted">Draft event</p>
            <h2 className="mt-2 text-lg font-semibold text-[#0e1b35]">
              Gala Dinner 2024
            </h2>
            <p className="mt-1 text-xs text-muted">EVT-2024-089</p>
          </div>
          <Link
            href="/admin/events/gala-dinner-2024/package-builder"
            className="mt-5 inline-flex w-fit items-center gap-2 text-sm font-medium text-electric hover:underline"
          >
            Lanjutkan draft
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </section>
      </div>
    </section>
  );
}
