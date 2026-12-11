"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  ArrowDownToLine,
  BarChart3,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Filter,
  Search,
  ShoppingBag,
  Store,
  WalletCards,
  X,
  type LucideIcon,
} from "lucide-react";
import {
  PAYMENT_STORE_EVENT,
  readPaymentSimulation,
  type PaymentStatus,
  type PaymentTransaction,
  type PaymentSimulationStore,
} from "@/lib/payments/payment-simulation";

type Order = {
  id: string;
  packageName: string;
  packagePrice: number;
  eventName: string;
  eventType: string;
  eventDate: string;
  location: string;
  guestCount: number;
  status: "PENDING" | "ACCEPTED" | "REJECTED";
  createdAt: string;
  user: { username: string; email: string };
  vendorProfile: { businessName: string };
};

type InvoiceStatus = "PAID" | "OUTSTANDING" | "OVERDUE";

type FinanceOverview = {
  ordersByStatus: { status: Order["status"]; count: number; amount: number }[];
  invoicesByStatus: { status: InvoiceStatus; count: number; amount: number }[];
  invoices: {
    id: string;
    invoiceNumber: string;
    description: string;
    amount: number;
    dueAt: string;
    status: InvoiceStatus;
    issuedAt: string;
    organization: { name: string };
    event: { name: string } | null;
  }[];
  invoiceTotal: number;
  page: number;
  pageSize: number;
};

type FinanceTab = "payments" | "invoices" | "payables";

const PAGE_SIZE = 10;

const formatRupiah = (value: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

function csvCell(value: string | number) {
  const text = String(value);
  const safeText = /^[=+\-@]/.test(text) ? `'${text}` : text;
  return `"${safeText.replaceAll('"', '""')}"`;
}

function downloadCsv(filename: string, rows: (string | number)[][]) {
  const csv = rows.map((row) => row.map(csvCell).join(",")).join("\r\n");
  const url = URL.createObjectURL(
    new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

const paymentStatusLabels: Record<PaymentStatus, string> = {
  PENDING: "Pending",
  UNDER_REVIEW: "Under Review",
  PAID: "Paid",
  FAILED: "Failed",
  EXPIRED: "Expired",
  REJECTED: "Rejected",
};

const paymentStatusStyles: Record<PaymentStatus, string> = {
  PENDING: "bg-[#e9edff] text-[#3659b5]",
  UNDER_REVIEW: "bg-[#fff1d6] text-[#875a00]",
  PAID: "bg-[#e7f5ec] text-[#247747]",
  FAILED: "bg-[#fde8e7] text-[#ba1a1a]",
  EXPIRED: "bg-[#eceef0] text-[#5d626c]",
  REJECTED: "bg-[#fde8e7] text-[#ba1a1a]",
};

const invoiceStatusLabels: Record<InvoiceStatus, string> = {
  PAID: "Paid",
  OUTSTANDING: "Outstanding",
  OVERDUE: "Overdue",
};

const invoiceStatusStyles: Record<InvoiceStatus, string> = {
  PAID: "bg-[#e7f5ec] text-[#247747]",
  OUTSTANDING: "bg-[#fff1d6] text-[#875a00]",
  OVERDUE: "bg-[#fde8e7] text-[#ba1a1a]",
};

export default function AdminOrders() {
  const [activeTab, setActiveTab] = useState<FinanceTab>("payments");
  const [orders, setOrders] = useState<Order[]>([]);
  const [paymentStore, setPaymentStore] = useState<PaymentSimulationStore | null>(null);
  const [finance, setFinance] = useState<FinanceOverview | null>(null);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [financeLoading, setFinanceLoading] = useState(true);
  const [ordersError, setOrdersError] = useState("");
  const [financeError, setFinanceError] = useState("");
  const [paymentError, setPaymentError] = useState("");
  const [query, setQuery] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");
  const [invoiceStatus, setInvoiceStatus] = useState("");
  const [invoicePage, setInvoicePage] = useState(1);
  const [paymentPage, setPaymentPage] = useState(1);
  const [selectedPayment, setSelectedPayment] = useState<PaymentTransaction | null>(null);

  useEffect(() => {
    let active = true;

    async function loadOrders() {
      try {
        const response = await fetch("/api/admin/orders?page=1&pageSize=100");
        const result = await response.json();
        if (!response.ok || !Array.isArray(result.items)) {
          throw new Error(result.error ?? "Could not load client orders.");
        }
        if (active) {
          setOrders(result.items);
          setOrdersError("");
        }
      } catch (error) {
        if (active) {
          setOrdersError(error instanceof Error ? error.message : "Could not load client orders.");
        }
      } finally {
        if (active) setOrdersLoading(false);
      }
    }

    void loadOrders();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    async function loadFinance() {
      setFinanceLoading(true);
      const params = new URLSearchParams({
        page: String(invoicePage),
        pageSize: String(PAGE_SIZE),
      });
      if (invoiceStatus) params.set("status", invoiceStatus);

      try {
        const response = await fetch(`/api/admin/finance?${params}`);
        const result = await response.json();
        if (
          !response.ok ||
          !Array.isArray(result.invoices) ||
          !Array.isArray(result.ordersByStatus) ||
          !Array.isArray(result.invoicesByStatus)
        ) {
          throw new Error(result.error ?? "Could not load finance data.");
        }
        if (active) {
          setFinance(result);
          setFinanceError("");
        }
      } catch (error) {
        if (active) {
          setFinanceError(error instanceof Error ? error.message : "Could not load finance data.");
        }
      } finally {
        if (active) setFinanceLoading(false);
      }
    }

    void loadFinance();
    return () => {
      active = false;
    };
  }, [invoicePage, invoiceStatus]);

  useEffect(() => {
    const refreshPaymentStore = () => {
      try {
        setPaymentStore(readPaymentSimulation());
        setPaymentError("");
      } catch (error) {
        setPaymentStore(null);
        setPaymentError(
          error instanceof Error ? error.message : "Could not read payment demo data.",
        );
      }
    };

    refreshPaymentStore();
    window.addEventListener(PAYMENT_STORE_EVENT, refreshPaymentStore);
    window.addEventListener("storage", refreshPaymentStore);
    return () => {
      window.removeEventListener(PAYMENT_STORE_EVENT, refreshPaymentStore);
      window.removeEventListener("storage", refreshPaymentStore);
    };
  }, []);

  const filteredPayments = useMemo(() => {
    const allPayments = paymentStore?.transactions ?? [];
    const normalizedQuery = query.trim().toLocaleLowerCase("en");
    return [...allPayments]
      .sort((first, second) => second.createdAt.localeCompare(first.createdAt))
      .filter((transaction) => {
        const booking = paymentStore?.demoBookings.find(
          (item) => item.id === transaction.bookingId && item.userId === transaction.userId,
        );
        const order = orders.find((item) => item.id === transaction.bookingId);
        const searchText = [
          transaction.reference,
          transaction.installmentLabel,
          booking?.customer.name,
          booking?.eventName,
          order?.user.username,
          order?.eventName,
        ]
          .filter(Boolean)
          .join(" ")
          .toLocaleLowerCase("en");
        return (
          (!paymentStatus || transaction.status === paymentStatus) &&
          (!normalizedQuery || searchText.includes(normalizedQuery))
        );
      });
  }, [orders, paymentStore, paymentStatus, query]);

  const filteredInvoices = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase("en");
    return (finance?.invoices ?? []).filter((invoice) =>
      `${invoice.invoiceNumber} ${invoice.description} ${invoice.organization.name} ${invoice.event?.name ?? ""}`
        .toLocaleLowerCase("en")
        .includes(normalizedQuery),
    );
  }, [finance?.invoices, query]);

  const paymentPageCount = Math.max(1, Math.ceil(filteredPayments.length / PAGE_SIZE));
  const visiblePayments = filteredPayments.slice(
    (paymentPage - 1) * PAGE_SIZE,
    paymentPage * PAGE_SIZE,
  );

  const invoiceSummary = finance?.invoicesByStatus ?? [];
  const outstandingInvoices = invoiceSummary
    .filter((item) => item.status === "OUTSTANDING" || item.status === "OVERDUE")
    .reduce((total, item) => total + item.amount, 0);
  const receivableCount = invoiceSummary
    .filter((item) => item.status === "OUTSTANDING" || item.status === "OVERDUE")
    .reduce((total, item) => total + item.count, 0);
  const paidInvoices = invoiceSummary.find((item) => item.status === "PAID");
  const orderValue = (finance?.ordersByStatus ?? []).reduce(
    (total, item) => total + item.amount,
    0,
  );
  const orderCount = (finance?.ordersByStatus ?? []).reduce(
    (total, item) => total + item.count,
    0,
  );
  const invoicePageCount = Math.max(
    1,
    Math.ceil((finance?.invoiceTotal ?? 0) / PAGE_SIZE),
  );

  const metrics: {
    label: string;
    value: string;
    detail: string;
    icon: LucideIcon;
    highlight?: boolean;
  }[] = [
    {
      label: "Total Receivables",
      value: formatRupiah(outstandingInvoices),
      detail: `${receivableCount} outstanding or overdue invoices`,
      icon: WalletCards,
    },
    {
      label: "Pending Payables",
      value: "—",
      detail: "Vendor payout tracking is not available",
      icon: Store,
    },
    {
      label: "Paid Corporate Invoices",
      value: formatRupiah(paidInvoices?.amount ?? 0),
      detail: `${paidInvoices?.count ?? 0} paid invoices · all time`,
      icon: CreditCard,
      highlight: true,
    },
    {
      label: "Marketplace Order Value",
      value: formatRupiah(orderValue),
      detail: `${orderCount} orders · not a payment total`,
      icon: ShoppingBag,
    },
  ];

  function exportCurrentTab() {
    if (activeTab === "payments") {
      downloadCsv("client-payments-demo.csv", [
        ["Reference", "Client", "Event", "Amount", "Method", "Status"],
        ...filteredPayments.map((transaction) => {
          const booking = paymentStore?.demoBookings.find(
            (item) => item.id === transaction.bookingId && item.userId === transaction.userId,
          );
          const order = orders.find((item) => item.id === transaction.bookingId);
          return [
            transaction.reference,
            booking?.customer.name ?? order?.user.username ?? "Client unavailable",
            booking?.eventName ?? order?.eventName ?? transaction.bookingId,
            transaction.amount,
            transaction.methodLabel,
            paymentStatusLabels[transaction.status],
          ];
        }),
      ]);
    } else if (activeTab === "invoices") {
      downloadCsv("corporate-invoices.csv", [
        ["Invoice", "Company", "Event", "Description", "Amount", "Due date", "Status"],
        ...filteredInvoices.map((invoice) => [
          invoice.invoiceNumber,
          invoice.organization.name,
          invoice.event?.name ?? "",
          invoice.description,
          invoice.amount,
          formatDate(invoice.dueAt),
          invoiceStatusLabels[invoice.status],
        ]),
      ]);
    }
  }

  function changeTab(nextTab: FinanceTab) {
    setActiveTab(nextTab);
    setQuery("");
    setPaymentStatus("");
    setPaymentPage(1);
    if (nextTab === "invoices") {
      setInvoiceStatus("");
      setInvoicePage(1);
    }
  }

  return (
    <section className="space-y-6">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-semibold text-electric">Finance Command Center</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-[#191c1e]">Overview</h1>
          <p className="mt-1 text-sm text-muted">
            Financial records available in EOHub.
          </p>
        </div>
        <span className="w-fit rounded-lg border border-line bg-white px-3 py-2 text-xs font-semibold text-muted">
          All-time data
        </span>
      </header>

      <div className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-4">
        {metrics.map(({ label, value, detail, icon: Icon, highlight }) => (
          <article
            key={label}
            className={`rounded-2xl border p-4 shadow-sm md:p-5 ${
              highlight
                ? "border-electric bg-electric text-white"
                : "border-line bg-white text-[#191c1e]"
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <p
                className={`text-xs font-semibold uppercase tracking-wide ${
                  highlight ? "text-white/75" : "text-muted"
                }`}
              >
                {label}
              </p>
              <Icon
                size={19}
                aria-hidden="true"
                className={highlight ? "text-white/70" : "text-electric"}
              />
            </div>
            <p className="mt-3 break-words text-xl font-bold tracking-tight md:text-2xl">
              {value}
            </p>
            <p className={`mt-2 text-[11px] ${highlight ? "text-white/80" : "text-muted"}`}>
              {detail}
            </p>
          </article>
        ))}
      </div>

      <p className="rounded-xl border border-[#e7d8ad] bg-[#fffaf0] px-4 py-3 text-xs leading-5 text-[#704b00]">
        Payment simulations are stored in this browser only. Vendor payables and
        profit margin are not reported because payout and cost records are not
        available in the finance data model.
      </p>

      <section className="overflow-hidden rounded-2xl border border-line bg-white shadow-sm">
        <div className="flex gap-2 overflow-x-auto border-b border-line px-4 pt-3">
          <TabButton
            active={activeTab === "payments"}
            onClick={() => changeTab("payments")}
          >
            Client Payments
          </TabButton>
          <TabButton
            active={activeTab === "invoices"}
            onClick={() => changeTab("invoices")}
          >
            Corporate Invoices
          </TabButton>
          <TabButton
            active={activeTab === "payables"}
            onClick={() => changeTab("payables")}
          >
            Vendor Payables
          </TabButton>
        </div>

        {activeTab === "payments" && (
          <div>
            <div className="flex flex-col justify-between gap-4 border-b border-line p-4 md:flex-row md:items-center md:px-5">
              <div>
                <h2 className="text-lg font-bold text-[#191c1e]">Recent Transactions</h2>
                <p className="mt-1 text-xs text-muted">
                  Browser-local payment simulation records.
                </p>
              </div>
              <TableControls
                query={query}
                onQueryChange={(value) => {
                  setQuery(value);
                  setPaymentPage(1);
                }}
                placeholder="Search transactions or clients..."
                status={paymentStatus}
                onStatusChange={(value) => {
                  setPaymentStatus(value);
                  setPaymentPage(1);
                }}
                statuses={[
                  ["", "All statuses"],
                  ["PENDING", "Pending"],
                  ["UNDER_REVIEW", "Under Review"],
                  ["PAID", "Paid"],
                  ["FAILED", "Failed"],
                  ["EXPIRED", "Expired"],
                  ["REJECTED", "Rejected"],
                ]}
                onExport={exportCurrentTab}
                exportDisabled={filteredPayments.length === 0}
              />
            </div>
            {paymentError && (
              <ErrorNotice message={paymentError} />
            )}
            {ordersError && (
              <ErrorNotice message={ordersError} />
            )}
            <div className="overflow-x-auto">
              <table className="w-full min-w-[800px] text-left">
                <thead className="border-b border-line bg-[#f7f8fa] text-[10px] font-semibold uppercase tracking-wide text-muted">
                  <tr>
                    <th scope="col" className="px-4 py-3 md:px-5">TX ID</th>
                    <th scope="col" className="px-4 py-3 md:px-5">Client / Event</th>
                    <th scope="col" className="px-4 py-3 md:px-5">Amount</th>
                    <th scope="col" className="px-4 py-3 md:px-5">Method</th>
                    <th scope="col" className="px-4 py-3 md:px-5">Status</th>
                    <th scope="col" className="px-4 py-3 text-right md:px-5">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {ordersLoading ? (
                    <TableMessage>Loading transaction records...</TableMessage>
                  ) : visiblePayments.length === 0 ? (
                    <TableMessage>
                      No payment simulations found in this browser.
                    </TableMessage>
                  ) : (
                    visiblePayments.map((transaction) => {
                      const booking = paymentStore?.demoBookings.find(
                        (item) =>
                          item.id === transaction.bookingId &&
                          item.userId === transaction.userId,
                      );
                      const order = orders.find(
                        (item) => item.id === transaction.bookingId,
                      );
                      return (
                        <tr key={transaction.id} className="transition-colors hover:bg-canvas">
                          <td className="px-4 py-4 text-xs font-medium text-muted md:px-5">
                            {transaction.reference}
                          </td>
                          <td className="px-4 py-4 md:px-5">
                            <p className="text-sm font-semibold text-[#191c1e]">
                              {booking?.customer.name ?? order?.user.username ?? "Client unavailable"}
                            </p>
                            <p className="mt-0.5 text-xs text-muted">
                              {booking?.eventName ?? order?.eventName ?? transaction.bookingId}
                            </p>
                          </td>
                          <td className="px-4 py-4 text-sm font-semibold text-[#191c1e] md:px-5">
                            {formatRupiah(transaction.amount)}
                          </td>
                          <td className="px-4 py-4 text-xs text-[#45464d] md:px-5">
                            {transaction.methodLabel}
                          </td>
                          <td className="px-4 py-4 md:px-5">
                            <StatusBadge
                              label={paymentStatusLabels[transaction.status]}
                              className={paymentStatusStyles[transaction.status]}
                            />
                          </td>
                          <td className="px-4 py-4 text-right md:px-5">
                            <button
                              type="button"
                              onClick={() => setSelectedPayment(transaction)}
                              className="rounded-lg border border-line px-3 py-1.5 text-xs font-semibold text-navy transition-colors hover:bg-canvas"
                            >
                              View
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
            <TablePagination
              start={filteredPayments.length === 0 ? 0 : (paymentPage - 1) * PAGE_SIZE + 1}
              end={Math.min(paymentPage * PAGE_SIZE, filteredPayments.length)}
              total={filteredPayments.length}
              page={paymentPage}
              pageCount={paymentPageCount}
              onPageChange={setPaymentPage}
              label="transactions"
            />
          </div>
        )}

        {activeTab === "invoices" && (
          <div>
            <div className="flex flex-col justify-between gap-4 border-b border-line p-4 md:flex-row md:items-center md:px-5">
              <div>
                <h2 className="text-lg font-bold text-[#191c1e]">Corporate Invoices</h2>
                <p className="mt-1 text-xs text-muted">
                  Invoice records from corporate workspaces.
                </p>
              </div>
              <TableControls
                query={query}
                onQueryChange={setQuery}
                placeholder="Search invoices, companies, events..."
                status={invoiceStatus}
                onStatusChange={(value) => {
                  setInvoiceStatus(value);
                  setInvoicePage(1);
                }}
                statuses={[
                  ["", "All statuses"],
                  ["PAID", "Paid"],
                  ["OUTSTANDING", "Outstanding"],
                  ["OVERDUE", "Overdue"],
                ]}
                onExport={exportCurrentTab}
                exportDisabled={filteredInvoices.length === 0}
              />
            </div>
            {financeError && <ErrorNotice message={financeError} />}
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px] text-left">
                <thead className="border-b border-line bg-[#f7f8fa] text-[10px] font-semibold uppercase tracking-wide text-muted">
                  <tr>
                    <th scope="col" className="px-4 py-3 md:px-5">Invoice</th>
                    <th scope="col" className="px-4 py-3 md:px-5">Company / Event</th>
                    <th scope="col" className="px-4 py-3 md:px-5">Amount</th>
                    <th scope="col" className="px-4 py-3 md:px-5">Due date</th>
                    <th scope="col" className="px-4 py-3 md:px-5">Status</th>
                    <th scope="col" className="px-4 py-3 md:px-5">Issued</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {financeLoading ? (
                    <TableMessage>Loading corporate invoices...</TableMessage>
                  ) : filteredInvoices.length === 0 ? (
                    <TableMessage>No corporate invoices found.</TableMessage>
                  ) : (
                    filteredInvoices.map((invoice) => (
                      <tr key={invoice.id} className="transition-colors hover:bg-canvas">
                        <td className="px-4 py-4 md:px-5">
                          <p className="text-sm font-semibold text-navy">{invoice.invoiceNumber}</p>
                          <p className="mt-0.5 text-xs text-muted">{invoice.description}</p>
                        </td>
                        <td className="px-4 py-4 md:px-5">
                          <p className="text-sm font-semibold text-[#191c1e]">
                            {invoice.organization.name}
                          </p>
                          <p className="mt-0.5 text-xs text-muted">
                            {invoice.event?.name ?? "General invoice"}
                          </p>
                        </td>
                        <td className="px-4 py-4 text-sm font-semibold text-[#191c1e] md:px-5">
                          {formatRupiah(invoice.amount)}
                        </td>
                        <td className="px-4 py-4 text-xs text-[#45464d] md:px-5">
                          {formatDate(invoice.dueAt)}
                        </td>
                        <td className="px-4 py-4 md:px-5">
                          <StatusBadge
                            label={invoiceStatusLabels[invoice.status]}
                            className={invoiceStatusStyles[invoice.status]}
                          />
                        </td>
                        <td className="px-4 py-4 text-xs text-muted md:px-5">
                          {formatDate(invoice.issuedAt)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            <TablePagination
              start={finance?.invoiceTotal ? (invoicePage - 1) * PAGE_SIZE + 1 : 0}
              end={Math.min(invoicePage * PAGE_SIZE, finance?.invoiceTotal ?? 0)}
              total={finance?.invoiceTotal ?? 0}
              page={invoicePage}
              pageCount={invoicePageCount}
              onPageChange={setInvoicePage}
              label="invoices"
            />
          </div>
        )}

        {activeTab === "payables" && (
          <div className="p-5 md:p-8">
            <div className="mx-auto max-w-xl rounded-2xl border border-dashed border-line bg-[#f7f8fa] p-8 text-center">
              <span className="mx-auto grid size-12 place-items-center rounded-xl bg-white text-muted shadow-sm">
                <Store size={22} aria-hidden="true" />
              </span>
              <h2 className="mt-4 text-lg font-bold text-navy">Vendor payables are not tracked yet</h2>
              <p className="mt-2 text-sm leading-6 text-muted">
                EOHub does not currently store vendor payout amounts or settlement
                statuses. No payable totals are shown until those records are available.
              </p>
            </div>
          </div>
        )}
      </section>

      <p className="flex items-start gap-2 text-xs leading-5 text-muted">
        <BarChart3 size={15} aria-hidden="true" className="mt-0.5 shrink-0" />
        Revenue by period and profit margin are not calculated: payment dates and
        complete vendor cost records are not available.
      </p>

      {selectedPayment && (
        <PaymentDetailsDialog
          transaction={selectedPayment}
          order={orders.find((item) => item.id === selectedPayment.bookingId)}
          onClose={() => setSelectedPayment(null)}
        />
      )}
    </section>
  );
}

function TabButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`shrink-0 border-b-2 px-4 py-3 text-sm font-semibold transition-colors ${
        active
          ? "border-electric text-navy"
          : "border-transparent text-muted hover:text-navy"
      }`}
    >
      {children}
    </button>
  );
}

function TableControls({
  query,
  onQueryChange,
  placeholder,
  status,
  onStatusChange,
  statuses,
  onExport,
  exportDisabled,
}: {
  query: string;
  onQueryChange: (value: string) => void;
  placeholder: string;
  status: string;
  onStatusChange: (value: string) => void;
  statuses: [string, string][];
  onExport: () => void;
  exportDisabled: boolean;
}) {
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
      <label className="relative min-w-0 flex-1 sm:w-64 sm:flex-none">
        <span className="sr-only">{placeholder}</span>
        <Search
          size={15}
          aria-hidden="true"
          className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"
        />
        <input
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder={placeholder}
          className="h-10 w-full rounded-lg border border-line bg-[#f7f8fa] pl-9 pr-3 text-xs outline-none transition focus:border-electric focus:bg-white"
        />
      </label>
      <label className="flex h-10 items-center gap-2 rounded-lg border border-line px-3">
        <Filter size={14} aria-hidden="true" className="text-muted" />
        <span className="sr-only">Filter by status</span>
        <select
          value={status}
          onChange={(event) => onStatusChange(event.target.value)}
          className="max-w-36 border-0 bg-transparent pr-5 text-xs text-[#45464d] outline-none focus:ring-0"
        >
          {statuses.map(([value, label]) => (
            <option key={value || "all"} value={value}>{label}</option>
          ))}
        </select>
      </label>
      <button
        type="button"
        onClick={onExport}
        disabled={exportDisabled}
        className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-electric px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#003ea7] disabled:cursor-not-allowed disabled:opacity-50"
      >
        <ArrowDownToLine size={14} aria-hidden="true" />
        Export
      </button>
    </div>
  );
}

function StatusBadge({ label, className }: { label: string; className: string }) {
  return (
    <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-semibold ${className}`}>
      {label}
    </span>
  );
}

function TableMessage({ children }: { children: ReactNode }) {
  return (
    <tr>
      <td colSpan={6} className="px-5 py-12 text-center text-sm text-muted">
        {children}
      </td>
    </tr>
  );
}

function TablePagination({
  start,
  end,
  total,
  page,
  pageCount,
  onPageChange,
  label,
}: {
  start: number;
  end: number;
  total: number;
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
  label: string;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-3 text-xs text-muted md:px-5">
      <span>Showing {start}–{end} of {total} {label}</span>
      <div className="flex items-center gap-1">
        <button
          type="button"
          aria-label="Previous page"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="grid size-8 place-items-center rounded-lg border border-transparent hover:bg-canvas disabled:opacity-40"
        >
          <ChevronLeft size={15} aria-hidden="true" />
        </button>
        <span className="min-w-8 text-center font-semibold text-navy">{page}</span>
        <span className="text-muted">/ {pageCount}</span>
        <button
          type="button"
          aria-label="Next page"
          disabled={page >= pageCount}
          onClick={() => onPageChange(page + 1)}
          className="grid size-8 place-items-center rounded-lg border border-transparent hover:bg-canvas disabled:opacity-40"
        >
          <ChevronRight size={15} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

function ErrorNotice({ message }: { message: string }) {
  return (
    <p role="alert" className="border-b border-[#efb7b0] bg-[#fff5f4] px-5 py-3 text-sm text-[#9d3127]">
      {message}
    </p>
  );
}

function PaymentDetailsDialog({
  transaction,
  order,
  onClose,
}: {
  transaction: PaymentTransaction;
  order: Order | undefined;
  onClose: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-navy/50 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="payment-details-title"
        className="w-full max-w-lg rounded-2xl border border-line bg-white p-5 shadow-xl md:p-6"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-electric">
              Client payment
            </p>
            <h2 id="payment-details-title" className="mt-1 text-xl font-bold text-navy">
              {transaction.reference}
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close payment details"
            onClick={onClose}
            className="rounded-lg p-2 text-muted hover:bg-canvas"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>
        <dl className="mt-5 grid gap-4 rounded-xl bg-canvas p-4 sm:grid-cols-2">
          <DetailItem label="Installment" value={transaction.installmentLabel} />
          <DetailItem label="Amount" value={formatRupiah(transaction.amount)} />
          <DetailItem label="Method" value={transaction.methodLabel} />
          <DetailItem label="Status" value={paymentStatusLabels[transaction.status]} />
          <DetailItem label="Event" value={order?.eventName ?? transaction.bookingId} />
          <DetailItem label="Client" value={order?.user.username ?? transaction.userId} />
          <DetailItem label="Created" value={formatDate(transaction.createdAt)} />
          <DetailItem label="Due" value={formatDate(transaction.expiresAt)} />
        </dl>
        {transaction.reviewNote && (
          <p className="mt-4 rounded-lg border border-line px-4 py-3 text-sm text-muted">
            Review note: {transaction.reviewNote}
          </p>
        )}
      </section>
    </div>
  );
}

function DetailItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-[11px] text-muted">{label}</dt>
      <dd className="mt-1 truncate text-sm font-semibold text-[#191c1e]">{value}</dd>
    </div>
  );
}
