"use client";

import Link from "next/link";
import {
  ArrowDownUp,
  ArrowLeft,
  ArrowRight,
  Bell,
  BriefcaseBusiness,
  CalendarDays,
  CheckCircle2,
  CircleDollarSign,
  Eye,
  FileText,
  MapPin,
  MessageSquare,
  PackageCheck,
  Plus,
  Search,
  Send,
  ShieldCheck,
  Star,
  WalletCards,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";
import { logoutAndRedirect } from "@/components/auth/logout";
import { getInitials } from "@/types/auth";
import {
  initialPackageComponents,
  organizationMembers,
  type PackageComponent,
  type PartnerRequest,
  type PartnerTransaction,
  type RequestStatus,
} from "./partner-data";
import { usePartnerState } from "./partner-state";
import {
  partnerSections,
  type PartnerSectionId,
} from "./partner-sections";

type ActiveSection = "overview" | PartnerSectionId;

const formatMoney = (amount: number) =>
  `Rp${amount.toLocaleString("id-ID")}`;

function isInCurrentMonth(date: string, currentDate: Date) {
  const [, month, year] = date.split(" ");
  const monthIndex = [
    "Jan", "Feb", "Mar", "Apr", "Mei", "Jun",
    "Jul", "Agu", "Sep", "Okt", "Nov", "Des",
  ].indexOf(month);

  return monthIndex === currentDate.getMonth() && Number(year) === currentDate.getFullYear();
}

const badgeClass: Record<string, string> = {
  "Baru Masuk": "bg-[#edf3ff] text-electric",
  Diterima: "bg-[#fff4df] text-[#8e5c00]",
  Aktif: "bg-[#edf3ff] text-electric",
  Ditolak: "bg-[#fff0f0] text-[#a63d3d]",
  Selesai: "bg-[#edf7ef] text-[#397247]",
  DiterimaPembayaran: "bg-[#edf7ef] text-[#397247]",
  Menunggu: "bg-[#fff4df] text-[#8e5c00]",
  Draft: "bg-canvas text-muted",
};

function Badge({ value }: { value: string }) {
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-[8px] font-semibold ${badgeClass[value] ?? "bg-canvas text-navy"}`}>
      {value}
    </span>
  );
}

function SectionHeader({
  section,
  onSearch,
  query,
}: {
  section: PartnerSectionId;
  onSearch: (value: string) => void;
  query: string;
}) {
  const meta = partnerSections[section];
  return (
    <div className="flex flex-col gap-4 min-[621px]:flex-row min-[621px]:items-end min-[621px]:justify-between">
      <div>
        <p className="text-[9px] font-bold uppercase tracking-[.14em] text-electric">Ruang Partner</p>
        <h1 className="mt-1 text-[26px] font-bold tracking-[-.04em]">{meta.title}</h1>
        <p className="mt-1 text-[10px] leading-relaxed text-muted">{meta.description}</p>
      </div>
      <label className="relative block min-[621px]:w-[230px]">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" aria-hidden="true" />
        <input
          value={query}
          onChange={(event) => onSearch(event.target.value)}
          aria-label={`Cari ${meta.title}`}
          placeholder={`Cari ${meta.title.toLowerCase()}`}
          className="h-10 w-full rounded-[9px] border border-line bg-white pl-9 pr-3 text-[10px] outline-none focus:border-electric focus:ring-2 focus:ring-electric/15"
        />
      </label>
    </div>
  );
}

function EmptyResults({ reset }: { reset: () => void }) {
  return (
    <div className="rounded-[12px] border border-dashed border-line bg-white p-8 text-center">
      <Search size={18} className="mx-auto text-muted" aria-hidden="true" />
      <p className="mt-3 text-[11px] font-semibold">Tidak ada hasil yang cocok</p>
      <button type="button" onClick={reset} className="mt-3 text-[9px] font-semibold text-electric">Hapus pencarian</button>
    </div>
  );
}

export default function PartnerWorkspace({
  activeSection,
}: {
  activeSection: ActiveSection;
}) {
  const { requests, setRequests, transactions, setTransactions, account, setAccount } =
    usePartnerState();
  const [components, setComponents] = useState(initialPackageComponents);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("Semua");
  const [sortNewest, setSortNewest] = useState(true);
  const [page, setPage] = useState(0);
  const [selectedRequest, setSelectedRequest] = useState<PartnerRequest | null>(null);
  const [requestAction, setRequestAction] = useState<"accept" | "reject" | null>(null);
  const [deadline, setDeadline] = useState("");
  const [rejectionReason, setRejectionReason] = useState("");
  const [actionError, setActionError] = useState("");
  const [feedback, setFeedback] = useState("");
  const [packageTab, setPackageTab] = useState<"paket" | "builder">("paket");
  const [packageSaved, setPackageSaved] = useState(false);
  const [communicationTab, setCommunicationTab] = useState<"pesan" | "notifikasi">("pesan");
  const [selectedConversation, setSelectedConversation] = useState("maya");
  const [messageDraft, setMessageDraft] = useState("");
  const [sentMessages, setSentMessages] = useState<string[]>([]);
  const [readNotices, setReadNotices] = useState<string[]>([]);
  const [organizationTab, setOrganizationTab] = useState<"overview" | "anggota" | "kontak" | "pengaturan">("overview");
  const [orgEditing, setOrgEditing] = useState(false);
  const [orgSaving, setOrgSaving] = useState(false);
  const [orgError, setOrgError] = useState("");
  const [loggingOut, setLoggingOut] = useState(false);
  const isPendingVerification = account?.businessProfile?.verificationStatus === "PENDING";
  const [orgContact, setOrgContact] = useState({
    email: account?.email ?? "",
    phone: account?.businessProfile?.businessPhone ?? account?.phone ?? "",
    address: account?.businessProfile?.businessAddress ?? "",
    city: account?.businessProfile?.city ?? "",
    postalCode: account?.businessProfile?.postalCode ?? "",
    website: account?.businessProfile?.website ?? "",
  });
  const [transactionsFilter, setTransactionsFilter] = useState("Semua");
  const [selectedTransaction, setSelectedTransaction] = useState<PartnerTransaction | null>(null);
  const [eventToComplete, setEventToComplete] = useState<PartnerRequest | null>(null);
  const [noticeFilter, setNoticeFilter] = useState("Semua");

  const notify = (text: string) => {
    setFeedback(text);
    window.setTimeout(() => setFeedback(""), 2800);
  };

  async function saveOrgContact() {
    setOrgError("");
    setOrgSaving(true);
    try {
      const res = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: orgContact.email,
          businessProfile: {
            businessPhone: orgContact.phone,
            businessAddress: orgContact.address,
            city: orgContact.city,
            postalCode: orgContact.postalCode,
            website: orgContact.website,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setOrgError(data.error ?? "Gagal menyimpan kontak organisasi.");
        return;
      }
      setAccount?.(data.user);
      setOrgEditing(false);
      notify("Informasi organisasi disimpan ke database.");
    } catch {
      setOrgError("Gagal terhubung ke server.");
    } finally {
      setOrgSaving(false);
    }
  }

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await logoutAndRedirect();
    } finally {
      setLoggingOut(false);
    }
  }

  const receivedAmount = transactions
    .filter((transaction) => transaction.status === "Diterima")
    .reduce((sum, transaction) => sum + transaction.amount, 0);
  const pendingAmount = transactions
    .filter((transaction) => transaction.status === "Menunggu")
    .reduce((sum, transaction) => sum + transaction.amount, 0);
  const activeRequests = requests.filter((request) =>
    ["Diterima", "Aktif"].includes(request.status),
  );
  const newRequests = requests.filter((request) => request.status === "Baru Masuk");
  const currentDate = new Date();
  const todayValue = [
    currentDate.getFullYear(),
    String(currentDate.getMonth() + 1).padStart(2, "0"),
    String(currentDate.getDate()).padStart(2, "0"),
  ].join("-");
  const upcomingRequests = activeRequests.filter((request) => request.dateValue >= todayValue);
  const monthlyReceivedAmount = transactions
    .filter((transaction) =>
      transaction.status === "Diterima" && isInCurrentMonth(transaction.date, currentDate),
    )
    .reduce((sum, transaction) => sum + transaction.amount, 0);
  const baseSearch = search.trim().toLowerCase();
  const requestResults = useMemo(() => {
    return requests
      .filter((request) => {
        const statusMatches =
          statusFilter === "Semua" || request.status === statusFilter;
        const textMatches = [
          request.id,
          request.customer,
          request.event,
          request.vendor,
          request.service,
          request.location,
        ]
          .join(" ")
          .toLowerCase()
          .includes(baseSearch);
        return statusMatches && textMatches;
      })
      .sort((a, b) =>
        sortNewest
          ? b.dateValue.localeCompare(a.dateValue)
          : a.dateValue.localeCompare(b.dateValue),
      );
  }, [baseSearch, requests, sortNewest, statusFilter]);
  const pageSize = 3;
  const displayedRequests = requestResults.slice(page * pageSize, (page + 1) * pageSize);
  const costTotal = components.reduce(
    (sum, component) => sum + component.vendorCost + component.operationalCost,
    0,
  );
  const sellingTotal = components.reduce(
    (sum, component) => sum + component.sellingPrice,
    0,
  );
  const grossMargin = sellingTotal - costTotal;
  const marginPercent = sellingTotal
    ? (grossMargin / sellingTotal) * 100
    : 0;
  const sectionSearchProps = {
    section: activeSection as PartnerSectionId,
    onSearch: (value: string) => {
      setSearch(value);
      setPage(0);
    },
    query: search,
  };

  function openRequestAction(action: "accept" | "reject") {
    setActionError("");
    setDeadline("");
    setRejectionReason("");
    setRequestAction(action);
  }

  function confirmRequestAction() {
    if (!selectedRequest || !requestAction) return;
    if (requestAction === "reject" && rejectionReason.trim().length < 8) {
      setActionError("Tuliskan alasan penolakan minimal 8 karakter.");
      return;
    }
    if (requestAction === "accept" && !deadline) {
      setActionError("Tentukan tenggat pelunasan terlebih dahulu.");
      return;
    }

    const newStatus: RequestStatus =
      requestAction === "accept" ? "Diterima" : "Ditolak";
    setRequests((current) =>
      current.map((request) =>
        request.id === selectedRequest.id
          ? {
              ...request,
              status: newStatus,
              deadline: requestAction === "accept" ? deadline : undefined,
              rejectionReason:
                requestAction === "reject" ? rejectionReason.trim() : undefined,
            }
          : request,
      ),
    );
    if (requestAction === "accept") {
      setTransactions((current) => [
        {
          id: `PAY-${selectedRequest.id.slice(-4)}`,
          requestId: selectedRequest.id,
          customer: selectedRequest.customer,
          event: selectedRequest.event,
          type: "DP",
          date: "Menunggu jadwal pembayaran",
          amount: selectedRequest.dp,
          status: "Menunggu",
        },
        ...current,
      ]);
    }
    setSelectedRequest(null);
    setRequestAction(null);
    notify(
      requestAction === "accept"
        ? "Permintaan diterima dalam simulasi. Tenggat pelunasan ditetapkan."
        : "Permintaan ditolak dalam simulasi dengan alasan yang tercatat.",
    );
  }

  function addComponent() {
    const newComponent: PackageComponent = {
      id: `component-${Date.now()}`,
      name: "Komponen baru",
      vendor: "Vendor belum dipilih",
      serviceLevel: "Pilih tingkat layanan",
      vendorCost: 0,
      operationalCost: 0,
      sellingPrice: 0,
    };
    setComponents((current) => [...current, newComponent]);
    setPackageSaved(false);
  }

  function updateComponent(
    id: string,
    key: keyof PackageComponent,
    value: string,
  ) {
    setComponents((current) =>
      current.map((component) =>
        component.id === id
          ? {
              ...component,
              [key]:
                key === "vendorCost" ||
                key === "operationalCost" ||
                key === "sellingPrice"
                  ? Number(value) || 0
                  : value,
            }
          : component,
      ),
    );
    setPackageSaved(false);
  }

  const header = activeSection === "overview" ? (
    <header className="flex flex-col justify-between gap-4 min-[621px]:flex-row min-[621px]:items-start">
      <div>
        <h1 className="text-[28px] font-bold tracking-[-.04em] min-[901px]:text-[42px]">Dashboard</h1>
        <p className="mt-1 text-[11px] text-muted">
          Welcome back, {account?.businessProfile?.businessName ?? "Vendor Partner"}. Here is your operational overview.
        </p>
      </div>
      <Link
        href="/partner/dashboard/komunikasi"
        className="relative hidden size-11 shrink-0 place-items-center rounded-full bg-white text-navy shadow-[0_1px_4px_rgba(16,29,55,.08)] min-[621px]:grid"
        aria-label="Pesan dan notifikasi"
      >
        <Bell size={17} />
        <span className="absolute right-2.5 top-2.5 size-1.5 rounded-full bg-gold" />
      </Link>
    </header>
  ) : (
    <SectionHeader {...sectionSearchProps} />
  );

  return (
    <div>
      {feedback && (
        <div role="status" className="fixed bottom-5 right-5 z-[100] max-w-[calc(100vw-40px)] rounded-[10px] bg-navy px-4 py-3 text-[10px] font-semibold text-white shadow-xl">
          {feedback}
        </div>
      )}

      {header}

      {activeSection === "overview" && (
        <section className="mt-7 space-y-6">
          <div className="grid grid-cols-2 gap-3 min-[1100px]:grid-cols-[repeat(3,minmax(0,1fr))_minmax(0,2.1fr]">
            {[
              {
                label: "New Requests",
                value: String(newRequests.length),
                note: "Need your attention",
                Icon: PackageCheck,
              },
              {
                label: "Confirmed Events",
                value: String(activeRequests.length),
                note: "Accepted bookings",
                Icon: BriefcaseBusiness,
              },
              {
                label: "Upcoming Events",
                value: String(upcomingRequests.length),
                note: "Scheduled ahead",
                Icon: CalendarDays,
              },
              {
                label: "Revenue This Month",
                value: formatMoney(monthlyReceivedAmount),
                note: "Payments received this month",
                Icon: CircleDollarSign,
              },
            ].map(({ label, value, note, Icon }) => (
              <article key={label} className="min-w-0 rounded-[14px] border border-line bg-white p-4 shadow-[0_1px_2px_rgba(16,29,55,.04)] min-[621px]:p-5">
                <div className="flex items-center gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#edf3ff] text-electric">
                    <Icon size={18} aria-hidden="true" />
                  </span>
                  <p className="text-[10px] font-semibold leading-tight text-muted min-[1100px]:text-[13px]">{label}</p>
                </div>
                <p className="mt-4 truncate text-[22px] font-bold tracking-[-.03em] min-[621px]:text-[24px] min-[1100px]:text-[30px]">{value}</p>
                <p className="mt-1 text-[9px] text-muted min-[1100px]:text-[11px]">{note}</p>
              </article>
            ))}
          </div>

          <article className="flex min-h-[90px] flex-wrap items-center justify-between gap-3 rounded-[14px] border border-line bg-white px-5 py-4 shadow-[0_1px_2px_rgba(16,29,55,.04)]">
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-full bg-[#fff4df] text-[#a86b00]">
                <Star size={18} aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-[11px] font-semibold">Vendor Rating</h2>
                <p className="mt-1 text-[9px] text-muted">Belum ada ulasan</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <p className="text-[22px] font-bold">— <span className="text-[12px] font-medium text-muted">/ 5.0</span></p>
              <div className="flex gap-0.5 text-[#ffb52e]" aria-label="Belum ada rating">
                {Array.from({ length: 5 }, (_, index) => (
                  <Star key={index} size={17} aria-hidden="true" />
                ))}
              </div>
            </div>
          </article>

          <section>
            <div className="mb-4 flex items-end justify-between gap-3">
              <div>
                <h2 className="text-[17px] font-bold tracking-[-.03em] min-[621px]:text-[20px]">Action Required: New Requests</h2>
              </div>
              <Link href="/partner/dashboard/permintaan" className="shrink-0 text-[10px] font-semibold text-electric hover:underline">
                View All <ArrowRight size={13} className="ml-1 inline" aria-hidden="true" />
              </Link>
            </div>

            <div className="grid gap-4">
              {newRequests.map((request) => (
                <article key={request.id} className="grid gap-5 rounded-[14px] border border-line border-l-[3px] border-l-electric bg-white p-4 shadow-[0_1px_2px_rgba(16,29,55,.04)] min-[760px]:grid-cols-[minmax(0,1fr)_230px] min-[760px]:items-center min-[760px]:p-5">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-[#e8eaed] px-2.5 py-1 text-[8px] font-semibold uppercase tracking-[.06em] text-[#555b64]">New Lead</span>
                      <span className="text-[9px] text-muted">Received {request.received}</span>
                    </div>
                    <h3 className="mt-3 text-[18px] font-bold tracking-[-.03em]">{request.service || request.event}</h3>
                    <p className="mt-1 text-[10px] text-muted">{request.customer} · {request.event} · {request.id}</p>
                    <div className="mt-4 grid gap-3 text-[10px] min-[500px]:grid-cols-2">
                      <p className="flex items-start gap-2">
                        <MapPin size={14} className="mt-0.5 shrink-0 text-muted" aria-hidden="true" />
                        <span><span className="block text-muted">Location</span><strong className="mt-0.5 block font-semibold">{request.location}</strong></span>
                      </p>
                      <p className="flex items-start gap-2">
                        <CalendarDays size={14} className="mt-0.5 shrink-0 text-muted" aria-hidden="true" />
                        <span><span className="block text-muted">Date</span><strong className="mt-0.5 block font-semibold">{request.eventDate}</strong></span>
                      </p>
                    </div>
                    <div className="mt-4 rounded-[9px] bg-[#f5f7fa] p-3">
                      <p className="text-[9px] font-semibold">Requirement</p>
                      <p className="mt-1 text-[9px] leading-relaxed text-muted">{request.requirements}</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2 min-[760px]:grid-cols-1">
                    <button
                      type="button"
                      onClick={() => setSelectedRequest(request)}
                      className="col-span-2 flex h-10 items-center justify-center gap-2 rounded-[9px] bg-navy text-[10px] font-semibold text-white hover:bg-[#10244b] min-[760px]:col-span-1 min-[760px]:bg-electric min-[760px]:hover:bg-[#0648b4]"
                    >
                      <Eye size={14} aria-hidden="true" />
                      <span className="min-[760px]:hidden">Lihat Detail</span>
                      <span className="hidden min-[760px]:inline">Lihat Permintaan</span>
                      <ArrowRight size={14} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedRequest(request);
                        openRequestAction("reject");
                      }}
                      className="h-10 rounded-[9px] border border-line text-[10px] font-semibold text-muted hover:bg-canvas"
                    >
                      Decline
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedRequest(request);
                        openRequestAction("accept");
                      }}
                      className="h-10 rounded-[9px] bg-electric text-[10px] font-semibold text-white hover:bg-[#0648b4]"
                    >
                      Accept
                    </button>
                    <Link href="/partner/dashboard/paket" className="flex h-9 items-center justify-center rounded-[9px] bg-[#e8eaed] text-[9px] font-semibold text-navy hover:bg-[#dfe2e6]">
                      Kirim Penawaran
                    </Link>
                    <Link href="/partner/dashboard/komunikasi" className="flex h-9 items-center justify-center gap-1 rounded-[9px] border border-line text-[9px] font-semibold text-navy hover:bg-canvas">
                      <MessageSquare size={12} aria-hidden="true" /> Tanya
                    </Link>
                  </div>
                </article>
              ))}
              {newRequests.length === 0 && (
                <div className="rounded-[14px] border border-dashed border-line bg-white px-5 py-10 text-center">
                  <CheckCircle2 size={22} className="mx-auto text-[#397247]" aria-hidden="true" />
                  <p className="mt-3 text-[11px] font-semibold">Semua permintaan baru sudah ditinjau</p>
                  <p className="mt-1 text-[9px] text-muted">Permintaan berikutnya akan muncul di sini.</p>
                </div>
              )}
            </div>
          </section>

        </section>
      )}

      {activeSection === "permintaan" && (
        <section className="mt-6">
          <div className="flex gap-2 overflow-x-auto border-b border-line">
            {["Semua", "Baru Masuk", "Diterima", "Aktif", "Ditolak", "Selesai"].map((status) => (
              <button key={status} type="button" onClick={() => { setStatusFilter(status); setPage(0); }} className={`shrink-0 border-b-2 px-3 pb-3 text-[9px] font-semibold ${statusFilter === status ? "border-electric text-electric" : "border-transparent text-muted hover:text-navy"}`}>{status}</button>
            ))}
          </div>
          <div className="mt-4 flex items-center justify-between gap-3">
            <p className="text-[9px] text-muted">{requestResults.length} permintaan</p>
            <button type="button" onClick={() => setSortNewest((current) => !current)} className="flex h-9 items-center gap-2 rounded-[8px] border border-line bg-white px-3 text-[9px] font-semibold"><ArrowDownUp size={13} /> Tanggal {sortNewest ? "terbaru" : "terlama"}</button>
          </div>
          <div className="mt-3 overflow-hidden rounded-[12px] border border-line bg-white">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[790px] text-left">
                <thead><tr className="border-b border-line bg-[#f7f8fa] text-[8px] uppercase tracking-[.06em] text-muted"><th className="px-5 py-3">Customer / ID</th><th className="py-3">Acara & kebutuhan</th><th className="py-3">Tanggal</th><th className="py-3">Nilai</th><th className="py-3">Status</th><th className="py-3">Detail</th></tr></thead>
                <tbody>
                  {displayedRequests.map((request) => (
                    <tr key={request.id} className="border-b border-[#f0f2f5] last:border-0 text-[9px]">
                      <td className="px-5 py-4"><strong className="block">{request.customer}</strong><span className="mt-1 block text-[8px] text-muted">{request.id}</span></td>
                      <td className="py-4"><strong className="block">{request.event}</strong><span className="mt-1 block max-w-[210px] truncate text-[8px] text-muted">{request.service} · {request.vendor}</span></td>
                      <td className="py-4">{request.eventDate}</td>
                      <td className="py-4 font-semibold">{formatMoney(request.total)}</td>
                      <td className="py-4"><Badge value={request.status} /></td>
                      <td className="py-4"><button type="button" onClick={() => setSelectedRequest(request)} className="font-semibold text-electric">Buka</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {displayedRequests.length === 0 && <div className="p-5"><EmptyResults reset={() => { setSearch(""); setStatusFilter("Semua"); }} /></div>}
            <div className="flex items-center justify-between border-t border-line px-5 py-3 text-[8px] text-muted">
              <span>Menampilkan {requestResults.length ? page * pageSize + 1 : 0}–{Math.min((page + 1) * pageSize, requestResults.length)} dari {requestResults.length}</span>
              <div className="flex gap-1">
                <button type="button" disabled={page === 0} onClick={() => setPage((value) => Math.max(0, value - 1))} className="grid size-8 place-items-center rounded-[7px] border border-line disabled:opacity-40" aria-label="Halaman sebelumnya"><ArrowLeft size={12} /></button>
                <button type="button" disabled={(page + 1) * pageSize >= requestResults.length} onClick={() => setPage((value) => value + 1)} className="grid size-8 place-items-center rounded-[7px] border border-line disabled:opacity-40" aria-label="Halaman selanjutnya"><ArrowRight size={12} /></button>
              </div>
            </div>
          </div>
        </section>
      )}

      {activeSection === "paket" && (
        <section className="mt-6">
          <div className="flex gap-5 border-b border-line">
            {(["paket", "builder"] as const).map((tab) => (
              <button key={tab} type="button" onClick={() => setPackageTab(tab)} className={`border-b-2 px-2 pb-3 text-[10px] font-semibold ${packageTab === tab ? "border-electric text-electric" : "border-transparent text-muted"}`}>{tab === "paket" ? "Paket tersimpan" : "Package builder"}</button>
            ))}
          </div>
          {packageTab === "paket" ? (
            <div className="mt-5 grid gap-4 min-[621px]:grid-cols-2">
              {[
                ["Corporate Gala Essentials", "Corporate", "3 komponen layanan", 32000000, "Draft"],
                ["Wedding Coordination", "Pernikahan", "4 komponen layanan", 48000000, "Aktif"],
              ].filter((item) => item.join(" ").toLowerCase().includes(baseSearch)).map(([name, type, count, price, status]) => (
                <article key={name as string} className="rounded-[12px] border border-line bg-white p-5">
                  <div className="flex items-start justify-between"><span className="grid size-10 place-items-center rounded-[10px] bg-[#edf3ff] text-electric"><PackageCheck size={18} /></span><Badge value={String(status)} /></div>
                  <p className="mt-5 text-[8px] font-bold uppercase tracking-[.1em] text-muted">{type}</p>
                  <h2 className="mt-1 text-[14px] font-bold">{name}</h2>
                  <p className="mt-2 text-[9px] text-muted">{count} · Harga demo</p>
                  <div className="mt-5 flex items-center justify-between border-t border-line pt-4"><strong className="text-[14px]">{formatMoney(Number(price))}</strong><button type="button" onClick={() => setPackageTab("builder")} className="text-[9px] font-semibold text-electric">Edit penawaran</button></div>
                </article>
              ))}
              <button type="button" onClick={() => setPackageTab("builder")} className="flex min-h-[170px] items-center justify-center gap-2 rounded-[12px] border border-dashed border-line bg-white text-[10px] font-semibold text-electric"><Plus size={15} /> Buat penawaran</button>
            </div>
          ) : (
            <div className="mt-5 grid gap-4 min-[1100px]:grid-cols-[230px_1fr_240px]">
              <aside className="rounded-[12px] border border-line bg-white p-4">
                <p className="text-[8px] font-bold uppercase tracking-[.1em] text-electric">Kebutuhan klien</p>
                <h2 className="mt-2 text-[12px] font-bold">Annual Company Gathering</h2>
                <dl className="mt-4 grid gap-3 text-[9px]">
                  <div><dt className="text-muted">Jenis acara</dt><dd className="mt-1 font-semibold">Corporate dinner</dd></div>
                  <div><dt className="text-muted">Tanggal & lokasi</dt><dd className="mt-1 font-semibold">17 Jan 2027 · Hotel Tentrem</dd></div>
                  <div><dt className="text-muted">Peserta</dt><dd className="mt-1 font-semibold">220 pax</dd></div>
                  <div><dt className="text-muted">Target anggaran</dt><dd className="mt-1 font-semibold text-electric">Rp35.000.000</dd></div>
                </dl>
                <div className="mt-4 border-t border-line pt-4"><p className="text-[8px] font-bold">Permintaan khusus</p><p className="mt-2 rounded-[8px] bg-canvas p-3 text-[8px] italic leading-relaxed text-muted">Panggung presentasi, signage perusahaan, area networking, dan alur acara yang ringkas.</p></div>
              </aside>

              <section className="rounded-[12px] border border-line bg-white p-4">
                <div className="flex items-center justify-between border-b border-line pb-4"><div><h2 className="text-[12px] font-bold">Komponen acara</h2><p className="mt-1 text-[8px] text-muted">Biaya dan harga jual dapat disesuaikan pada demo ini.</p></div><button type="button" onClick={addComponent} className="flex h-8 items-center gap-1 rounded-[8px] border border-line px-2 text-[8px] font-semibold"><Plus size={12} /> Komponen</button></div>
                <div className="mt-3 grid gap-3">
                  {components.map((component) => (
                    <article key={component.id} className="rounded-[10px] border border-line p-3">
                      <div className="flex items-center justify-between gap-2"><div><input value={component.name} onChange={(event) => updateComponent(component.id, "name", event.target.value)} aria-label="Nama komponen" className="w-full bg-transparent text-[10px] font-bold outline-none focus:border-b focus:border-electric" /><p className="mt-1 text-[8px] text-muted">{component.vendor} · {component.serviceLevel}</p></div><button type="button" onClick={() => setComponents((current) => current.filter((item) => item.id !== component.id))} className="text-[8px] font-semibold text-[#a63d3d]">Hapus</button></div>
                      <div className="mt-3 grid grid-cols-3 gap-2">
                        {[
                          ["Vendor cost", "vendorCost"],
                          ["Operational", "operationalCost"],
                          ["Harga jual", "sellingPrice"],
                        ].map(([label, key]) => (
                          <label key={key} className="grid gap-1 text-[7px] text-muted">{label}<input type="number" min="0" value={component[key as keyof PackageComponent] as number} onChange={(event) => updateComponent(component.id, key as keyof PackageComponent, event.target.value)} className="h-9 min-w-0 rounded-[7px] border border-line bg-canvas px-2 text-[9px] font-semibold text-navy outline-none focus:border-electric" /></label>
                        ))}
                      </div>
                    </article>
                  ))}
                </div>
              </section>

              <aside className="h-fit rounded-[12px] bg-navy p-4 text-white">
                <p className="text-[9px] font-bold uppercase tracking-[.1em]">Analisis biaya</p>
                <div className="mt-4 grid gap-3 text-[9px]">
                  <p className="flex justify-between"><span className="text-[#b8c5dd]">Biaya vendor</span><strong>{formatMoney(components.reduce((sum, item) => sum + item.vendorCost, 0))}</strong></p>
                  <p className="flex justify-between"><span className="text-[#b8c5dd]">Operasional</span><strong>{formatMoney(components.reduce((sum, item) => sum + item.operationalCost, 0))}</strong></p>
                  <p className="flex justify-between border-t border-white/15 pt-3"><span>Total biaya</span><strong>{formatMoney(costTotal)}</strong></p>
                  <p className="flex justify-between"><span>Harga jual</span><strong>{formatMoney(sellingTotal)}</strong></p>
                  <p className="flex justify-between border-t border-white/15 pt-3"><span>Estimasi margin</span><strong className={grossMargin < 0 ? "text-[#ffb5a8]" : "text-gold"}>{formatMoney(grossMargin)} ({marginPercent.toFixed(1)}%)</strong></p>
                </div>
                <p className="mt-4 text-[7px] leading-relaxed text-[#b8c5dd]">Angka hanya simulasi penyusunan penawaran dan belum dikirim ke klien.</p>
                {packageSaved && <p role="status" className="mt-3 text-[8px] font-semibold text-[#c8e5d0]">Draft tersimpan sementara.</p>}
                <button type="button" onClick={() => { setPackageSaved(true); notify("Draft penawaran tersimpan sementara."); }} className="mt-4 h-10 w-full rounded-[8px] border border-white/35 text-[9px] font-semibold">Simpan draft</button>
                <button type="button" onClick={() => { setPackageSaved(true); notify("Proposal dibuat dalam pratinjau lokal."); }} className="mt-2 h-10 w-full rounded-[8px] bg-electric text-[9px] font-semibold">Pratinjau proposal</button>
              </aside>
            </div>
          )}
        </section>
      )}

      {activeSection === "pelaksanaan" && (
        <section className="mt-6">
          <div className="grid gap-3 min-[621px]:grid-cols-3">
            {[
              ["Persiapan", requests.filter((request) => request.status === "Diterima").length],
              ["Sedang berjalan", requests.filter((request) => request.status === "Aktif").length],
              ["Selesai", requests.filter((request) => request.status === "Selesai").length],
            ].map(([label, count]) => (
              <article key={label} className="rounded-[11px] border border-line bg-white p-4">
                <p className="text-[8px] text-muted">{label}</p>
                <p className="mt-2 text-[20px] font-bold">{count}</p>
              </article>
            ))}
          </div>
          <div className="mt-5 grid gap-3">
            {requests
              .filter((request) => ["Diterima", "Aktif", "Selesai"].includes(request.status))
              .filter((request) => !baseSearch || `${request.customer} ${request.event} ${request.vendor}`.toLowerCase().includes(baseSearch))
              .map((request) => (
                <article key={request.id} className="grid gap-4 rounded-[12px] border border-line bg-white p-4 min-[621px]:grid-cols-[1fr_1fr_auto] min-[621px]:items-center">
                  <div className="flex items-start gap-3">
                    <span className="grid size-10 shrink-0 place-items-center rounded-[9px] bg-[#edf3ff] text-electric"><CalendarDays size={17} /></span>
                    <div><h2 className="text-[11px] font-bold">{request.event}</h2><p className="mt-1 text-[8px] text-muted">{request.id} · {request.customer}</p></div>
                  </div>
                  <div className="grid gap-1 text-[8px] text-muted"><span className="flex items-center gap-1"><CalendarDays size={12} /> {request.eventDate}</span><span className="flex items-center gap-1"><MapPin size={12} /> {request.location}</span></div>
                  <div className="flex items-center justify-between gap-3"><Badge value={request.status} />{request.status !== "Selesai" ? <button type="button" onClick={() => setEventToComplete(request)} className="h-9 rounded-[8px] border border-line px-3 text-[8px] font-semibold">Tandai selesai</button> : <CheckCircle2 size={17} className="text-[#397247]" />}</div>
                </article>
              ))}
          </div>
          <p className="mt-4 text-[8px] leading-relaxed text-muted">Data acara dan status adalah contoh untuk prototipe. Penanda selesai hanya mengubah tampilan lokal.</p>
        </section>
      )}

      {activeSection === "keuangan" && (
        <section className="mt-6">
          <div className="grid gap-3 min-[621px]:grid-cols-3">
            {[
              ["Dana diterima", receivedAmount],
              ["DP diterima", transactions.filter((item) => item.type === "DP" && item.status === "Diterima").reduce((sum, item) => sum + item.amount, 0)],
              ["Menunggu pembayaran", pendingAmount],
            ].map(([label, amount]) => (
              <article key={label as string} className="rounded-[12px] border border-line bg-white p-4">
                <p className="text-[8px] text-muted">{label as string}</p>
                <p className="mt-2 text-[19px] font-bold">{formatMoney(Number(amount))}</p>
                <p className="mt-1 text-[8px] text-muted">Total dihitung dari transaksi demo</p>
              </article>
            ))}
          </div>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex gap-2">
              {["Semua", "DP", "Pelunasan"].map((filter) => (
                <button key={filter} type="button" onClick={() => setTransactionsFilter(filter)} className={`h-9 rounded-[8px] px-3 text-[9px] font-semibold ${transactionsFilter === filter ? "bg-navy text-white" : "border border-line bg-white text-muted"}`}>{filter}</button>
              ))}
            </div>
            <button type="button" onClick={() => notify("Laporan transaksi demo siap ditinjau.")} className="flex h-9 items-center gap-2 rounded-[8px] border border-line bg-white px-3 text-[9px] font-semibold"><FileText size={13} /> Ringkasan</button>
          </div>
          <div className="mt-3 overflow-hidden rounded-[12px] border border-line bg-white">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left">
                <thead><tr className="border-b border-line bg-[#f7f8fa] text-[8px] uppercase tracking-[.06em] text-muted"><th className="px-5 py-3">ID Transaksi</th><th className="py-3">Customer / Acara</th><th className="py-3">Jenis</th><th className="py-3">Tanggal</th><th className="py-3">Nominal</th><th className="py-3">Status</th><th className="py-3">Aksi</th></tr></thead>
                <tbody>
                  {transactions
                    .filter((transaction) => transactionsFilter === "Semua" || transaction.type === transactionsFilter)
                    .filter((transaction) => !baseSearch || `${transaction.id} ${transaction.customer} ${transaction.event}`.toLowerCase().includes(baseSearch))
                    .map((transaction) => (
                      <tr key={transaction.id} className="border-b border-[#f0f2f5] last:border-0 text-[9px]">
                        <td className="px-5 py-4 font-semibold">{transaction.id}<span className="mt-1 block text-[8px] font-normal text-muted">{transaction.requestId}</span></td>
                        <td className="py-4"><strong>{transaction.customer}</strong><span className="mt-1 block text-[8px] text-muted">{transaction.event}</span></td>
                        <td className="py-4">{transaction.type}</td>
                        <td className="py-4">{transaction.date}</td>
                        <td className="py-4 font-semibold">{formatMoney(transaction.amount)}</td>
                        <td className="py-4"><Badge value={transaction.status === "Diterima" ? "DiterimaPembayaran" : "Menunggu"} /></td>
                        <td className="py-4"><button type="button" onClick={() => setSelectedTransaction(transaction)} className="text-[8px] font-semibold text-electric">{transaction.status === "Menunggu" ? "Perbarui" : "Detail"}</button></td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
            {transactions.length === 0 && <p className="p-5 text-center text-[9px] text-muted">Belum ada transaksi demo.</p>}
          </div>
          <p className="mt-3 text-[8px] leading-relaxed text-muted">Pencatatan ini hanya pratinjau. Tidak ada pembayaran, pencairan, atau proses refund yang dijalankan.</p>
        </section>
      )}

      {activeSection === "komunikasi" && (
        <section className="mt-6">
          <div className="flex gap-5 border-b border-line">
            {(["pesan", "notifikasi"] as const).map((tab) => (
              <button key={tab} type="button" onClick={() => setCommunicationTab(tab)} className={`border-b-2 px-2 pb-3 text-[10px] font-semibold ${communicationTab === tab ? "border-electric text-electric" : "border-transparent text-muted"}`}>
                {tab === "pesan" ? "Percakapan" : "Notifikasi"}
              </button>
            ))}
          </div>
          {communicationTab === "pesan" ? (
            <div className="mt-4 grid overflow-hidden rounded-[12px] border border-line bg-white min-[760px]:grid-cols-[245px_1fr]">
              <aside className="border-b border-line p-3 min-[760px]:border-b-0 min-[760px]:border-r">
                {[
                  ["maya", "Maya & Aditya", "Mohon cek ketersediaan vendor dekor.", "Baru"],
                  ["nusantara", "PT Nusantara", "Rincian acara sudah kami kirim.", "Kemarin"],
                ].filter((item) => !baseSearch || item.join(" ").toLowerCase().includes(baseSearch)).map(([id, name, preview, time]) => (
                  <button key={id} type="button" onClick={() => setSelectedConversation(id)} className={`w-full rounded-[9px] px-3 py-3 text-left ${selectedConversation === id ? "bg-[#edf3ff]" : "hover:bg-canvas"}`}>
                    <span className="flex items-center justify-between"><strong className="text-[9px]">{name}</strong><small className="text-[7px] text-muted">{time}</small></span>
                    <span className="mt-1 block truncate text-[8px] text-muted">{preview}</span>
                  </button>
                ))}
              </aside>
              <div className="flex min-h-[370px] flex-col p-4 min-[621px]:p-5">
                <div className="flex items-center justify-between border-b border-line pb-4">
                  <div><h2 className="text-[11px] font-bold">{selectedConversation === "maya" ? "Maya & Aditya" : "PT Nusantara"}</h2><p className="mt-1 text-[8px] text-muted">{selectedConversation === "maya" ? "Permintaan REQ-2612" : "Permintaan REQ-2608"}</p></div>
                  <Link href="/partner/dashboard/permintaan" className="text-[8px] font-semibold text-electric">Lihat permintaan</Link>
                </div>
                <div className="flex-1 space-y-3 py-5">
                  <p className="max-w-[320px] rounded-[10px] rounded-tl-none bg-canvas p-3 text-[9px] leading-relaxed">{selectedConversation === "maya" ? "Halo, apakah palet sage dan putih masih dapat disiapkan untuk tanggal acara kami?" : "Kami mengirimkan kebutuhan untuk gathering tahunan. Mohon kabari jika ada yang perlu dilengkapi."}</p>
                  {sentMessages.map((message, index) => <p key={`${index}-${message}`} className="ml-auto max-w-[320px] rounded-[10px] rounded-tr-none bg-navy p-3 text-[9px] leading-relaxed text-white">{message}</p>)}
                </div>
                {isPendingVerification ? (
                  <div role="alert" className="rounded-[9px] border border-[#f0d59a] bg-[#fff8e8] px-4 py-3 text-[9px] leading-relaxed text-[#805a0b]">
                    Percakapan dinonaktifkan saat akun masih berstatus menunggu verifikasi.
                  </div>
                ) : (
                  <form onSubmit={(event) => { event.preventDefault(); if (!messageDraft.trim()) return; setSentMessages((current) => [...current, messageDraft.trim()]); setMessageDraft(""); notify("Pesan ditambahkan pada simulasi lokal."); }} className="flex gap-2">
                    <input value={messageDraft} onChange={(event) => setMessageDraft(event.target.value)} aria-label="Tulis pesan" placeholder="Tulis pesan..." className="h-10 min-w-0 flex-1 rounded-[9px] border border-line px-3 text-[9px] outline-none focus:border-electric" />
                    <button type="submit" className="grid size-10 place-items-center rounded-[9px] bg-navy text-white" aria-label="Kirim pesan"><Send size={14} /></button>
                  </form>
                )}
              </div>
            </div>
          ) : (
            <div className="mt-4 grid gap-2">
              {[
                ["req-new", "Permintaan baru", "Maya & Aditya mengirim permintaan untuk pernikahan 20 Desember.", "Baru saja", "Permintaan"],
                ["dp", "Pembayaran DP tercatat", "DP Engagement Nadia tercatat pada demo transaksi.", "29 Nov 2026", "Pembayaran"],
                ["event", "Acara selesai", "Birthday Dinner telah ditandai selesai.", "22 Nov 2026", "Acara"],
              ].filter((item) => (noticeFilter === "Semua" || item[4] === noticeFilter) && (!baseSearch || item.join(" ").toLowerCase().includes(baseSearch))).map(([id, title, detail, time, type]) => {
                const read = readNotices.includes(id);
                return (
                  <article key={id} className={`flex gap-3 rounded-[11px] border p-4 ${read ? "border-line bg-white" : "border-[#cfddf7] bg-[#f6f8ff]"}`}>
                    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-white text-electric">{type === "Pembayaran" ? <WalletCards size={15} /> : type === "Acara" ? <CalendarDays size={15} /> : <Bell size={15} />}</span>
                    <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h3 className="text-[9px] font-bold">{title}</h3>{!read && <span className="size-1.5 rounded-full bg-electric" />}</div><p className="mt-1 text-[8px] leading-relaxed text-muted">{detail}</p><p className="mt-2 text-[7px] text-muted">{time}</p></div>
                    <button type="button" onClick={() => setReadNotices((current) => current.includes(id) ? current : [...current, id])} className="self-center text-[8px] font-semibold text-electric">{read ? "Dibaca" : "Tandai dibaca"}</button>
                  </article>
                );
              })}
            </div>
          )}
          {communicationTab === "notifikasi" && (
            <div className="mt-3 flex gap-2 overflow-x-auto">
              {["Semua", "Permintaan", "Pembayaran", "Acara"].map((filter) => <button key={filter} type="button" onClick={() => setNoticeFilter(filter)} className={`h-8 shrink-0 rounded-full px-3 text-[8px] font-semibold ${noticeFilter === filter ? "bg-navy text-white" : "border border-line bg-white text-muted"}`}>{filter}</button>)}
            </div>
          )}
        </section>
      )}

      {activeSection === "organisasi" && (
        <section className="mt-6">
          <div className="flex gap-4 overflow-x-auto border-b border-line">
            {([
              ["overview", "Overview"],
              ["anggota", "Anggota & PIC"],
              ["kontak", "Kontak"],
              ["pengaturan", "Pengaturan"],
            ] as const).map(([tab, title]) => (
              <button key={tab} type="button" onClick={() => setOrganizationTab(tab)} className={`shrink-0 border-b-2 px-2 pb-3 text-[9px] font-semibold ${organizationTab === tab ? "border-electric text-electric" : "border-transparent text-muted"}`}>{title}</button>
            ))}
          </div>
          {organizationTab === "overview" && (() => {
            const biz = account?.businessProfile;
            const orgName = biz?.businessName ?? "Organisasi Partner";
            const orgCategory =
              biz?.businessCategory === "Lainnya" && biz.customCategory
                ? `Lainnya (${biz.customCategory})`
                : (biz?.businessCategory ?? "-");
            const orgLocation = [biz?.city, biz?.country].filter(Boolean).join(", ") || "-";
            const statusText =
              biz?.verificationStatus === "VERIFIED"
                ? "Terverifikasi"
                : biz?.verificationStatus === "REJECTED"
                  ? "Ditolak"
                  : "Menunggu Verifikasi";

            return (
              <div className="mt-5 grid gap-4 min-[900px]:grid-cols-[1fr_270px]">
                <article className="rounded-[12px] border border-line bg-white p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="grid size-12 place-items-center rounded-[11px] bg-navy text-[12px] font-bold text-white">
                        {getInitials(orgName, "PT")}
                      </span>
                      <div>
                        <h2 className="text-[15px] font-bold">{orgName}</h2>
                        <p className="mt-1 text-[8px] text-muted">
                          Organisasi Partner · PIC: {account?.username ?? "-"}
                        </p>
                      </div>
                    </div>
                    <Badge value={statusText} />
                  </div>
                  <div className="mt-5 grid gap-4 border-t border-line pt-5 min-[621px]:grid-cols-2">
                    <div>
                      <p className="text-[8px] font-bold uppercase text-muted">Kategori</p>
                      <p className="mt-1 text-[10px]">{orgCategory}</p>
                    </div>
                    <div>
                      <p className="text-[8px] font-bold uppercase text-muted">Lokasi</p>
                      <p className="mt-1 text-[10px]">
                        {orgLocation}
                        {biz?.postalCode ? ` (${biz.postalCode})` : ""}
                      </p>
                    </div>
                    <div>
                      <p className="text-[8px] font-bold uppercase text-muted">Rentang Harga</p>
                      <p className="mt-1 text-[10px]">{biz?.priceRange ?? "-"}</p>
                    </div>
                    <div>
                      <p className="text-[8px] font-bold uppercase text-muted">Situs</p>
                      <p className="mt-1 text-[10px]">{biz?.website || "-"}</p>
                    </div>
                    <div className="min-[621px]:col-span-2">
                      <p className="text-[8px] font-bold uppercase text-muted">Alamat kantor</p>
                      <p className="mt-1 max-w-[680px] text-[9px] leading-relaxed text-muted">
                        {biz?.businessAddress || "-"}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setOrganizationTab("kontak");
                      setOrgEditing(true);
                    }}
                    className="mt-5 h-9 rounded-[8px] border border-line px-3 text-[9px] font-semibold"
                  >
                    Edit informasi kontak
                  </button>
                </article>
                <aside className="rounded-[12px] border border-line bg-white p-5">
                  <div className="flex items-center gap-2">
                    <ShieldCheck size={16} className="text-electric" />
                    <h3 className="text-[11px] font-bold">Status verifikasi</h3>
                  </div>
                  <p className="mt-3 text-[9px] leading-relaxed text-muted">
                    Status verifikasi akun Partner Anda diambil langsung dari data pendaftaran pada
                    database EOHub.
                  </p>
                  <div
                    className={`mt-4 flex items-center gap-2 rounded-[8px] p-3 text-[9px] font-semibold ${
                      biz?.verificationStatus === "VERIFIED"
                        ? "bg-[#edf7ef] text-[#397247]"
                        : biz?.verificationStatus === "REJECTED"
                          ? "bg-[#fff1ef] text-[#9d3127]"
                          : "bg-[#fff4df] text-[#9a6500]"
                    }`}
                  >
                    <CheckCircle2 size={14} /> {statusText}
                  </div>
                </aside>
              </div>
            );
          })()}
          {organizationTab === "anggota" && (
            <div className="mt-5 overflow-hidden rounded-[12px] border border-line bg-white">
              <div className="flex items-center justify-between border-b border-line px-5 py-4"><div><h2 className="text-[12px] font-bold">Anggota organisasi</h2><p className="mt-1 text-[8px] text-muted">PIC yang mengelola kegiatan Partner.</p></div><button type="button" onClick={() => notify("Penambahan anggota tim segera hadir.")} className="flex h-9 items-center gap-1 rounded-[8px] bg-navy px-3 text-[8px] font-semibold text-white"><Plus size={12} /> Tambah anggota</button></div>
              {account && (
                <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
                  <div className="flex items-center gap-3">
                    <span className="grid size-9 place-items-center rounded-full bg-[#edf3ff] text-[8px] font-bold text-electric">
                      {getInitials(account.username, "PT")}
                    </span>
                    <div>
                      <h3 className="text-[9px] font-bold">{account.username}</h3>
                      <p className="mt-1 text-[8px] text-muted">
                        Penanggung Jawab Utama · {account.email} ({account.phone})
                      </p>
                    </div>
                  </div>
                  <Badge value="PIC Utama" />
                </div>
              )}
              {organizationMembers.slice(1).map((member) => <div key={member.contact} className="flex items-center justify-between gap-3 border-b border-line px-5 py-4 last:border-0"><div className="flex items-center gap-3"><span className="grid size-9 place-items-center rounded-full bg-[#edf3ff] text-[8px] font-bold text-electric">{member.name.split(" ").map((part) => part[0]).slice(0,2).join("")}</span><div><h3 className="text-[9px] font-bold">{member.name}</h3><p className="mt-1 text-[8px] text-muted">{member.title} · {member.contact}</p></div></div><Badge value="Anggota" /></div>)}
            </div>
          )}
          {organizationTab === "kontak" && (
            <div className="mt-5 rounded-[12px] border border-line bg-white p-5">
              <div className="mb-4 flex items-center justify-between border-b border-line pb-3">
                <div>
                  <h2 className="text-[12px] font-bold">Kontak &amp; Lokasi Organisasi</h2>
                  <p className="mt-0.5 text-[8px] text-muted">Data sesuai input pendaftaran akun Partner.</p>
                </div>
                <div className="flex items-center gap-2">
                  {orgEditing && (
                    <button
                      type="button"
                      disabled={orgSaving}
                      onClick={saveOrgContact}
                      className="h-8 rounded-[8px] bg-navy px-3 text-[9px] font-semibold text-white disabled:opacity-50"
                    >
                      {orgSaving ? "Menyimpan..." : "Simpan"}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setOrgEditing((curr) => !curr);
                      setOrgError("");
                    }}
                    className="h-8 rounded-[8px] border border-line px-3 text-[9px] font-semibold"
                  >
                    {orgEditing ? "Batal" : "Edit"}
                  </button>
                </div>
              </div>
              {orgError && (
                <p role="alert" className="mb-3 text-[10px] font-semibold text-red-600">
                  {orgError}
                </p>
              )}
              <div className="grid gap-4 min-[621px]:grid-cols-2">
                <label className="grid gap-2 text-[9px] font-semibold">
                  Email organisasi
                  <input
                    type="email"
                    value={orgContact.email}
                    onChange={(e) => setOrgContact((p) => ({ ...p, email: e.target.value }))}
                    readOnly={!orgEditing}
                    className={`h-10 rounded-[8px] border border-line px-3 text-[9px] font-normal ${orgEditing ? "bg-white" : "bg-canvas"}`}
                  />
                </label>
                <label className="grid gap-2 text-[9px] font-semibold">
                  Nomor kontak perusahaan
                  <input
                    type="tel"
                    value={orgContact.phone}
                    onChange={(e) => setOrgContact((p) => ({ ...p, phone: e.target.value }))}
                    readOnly={!orgEditing}
                    className={`h-10 rounded-[8px] border border-line px-3 text-[9px] font-normal ${orgEditing ? "bg-white" : "bg-canvas"}`}
                  />
                </label>
                <label className="grid gap-2 text-[9px] font-semibold">
                  Daerah / Kota
                  <input
                    value={orgContact.city}
                    onChange={(e) => setOrgContact((p) => ({ ...p, city: e.target.value }))}
                    readOnly={!orgEditing}
                    className={`h-10 rounded-[8px] border border-line px-3 text-[9px] font-normal ${orgEditing ? "bg-white" : "bg-canvas"}`}
                  />
                </label>
                <label className="grid gap-2 text-[9px] font-semibold">
                  Kode pos
                  <input
                    value={orgContact.postalCode}
                    onChange={(e) => setOrgContact((p) => ({ ...p, postalCode: e.target.value.replace(/\D/g, "") }))}
                    readOnly={!orgEditing}
                    className={`h-10 rounded-[8px] border border-line px-3 text-[9px] font-normal ${orgEditing ? "bg-white" : "bg-canvas"}`}
                  />
                </label>
                <label className="grid gap-2 text-[9px] font-semibold min-[621px]:col-span-2">
                  Situs
                  <input
                    type="url"
                    value={orgContact.website}
                    onChange={(e) => setOrgContact((p) => ({ ...p, website: e.target.value }))}
                    readOnly={!orgEditing}
                    className={`h-10 rounded-[8px] border border-line px-3 text-[9px] font-normal ${orgEditing ? "bg-white" : "bg-canvas"}`}
                  />
                </label>
                <label className="grid gap-2 text-[9px] font-semibold min-[621px]:col-span-2">
                  Alamat kantor
                  <textarea
                    value={orgContact.address}
                    onChange={(e) => setOrgContact((p) => ({ ...p, address: e.target.value }))}
                    readOnly={!orgEditing}
                    className={`min-h-20 rounded-[8px] border border-line p-3 text-[9px] font-normal ${orgEditing ? "bg-white" : "bg-canvas"}`}
                  />
                </label>
              </div>
            </div>
          )}
          {organizationTab === "pengaturan" && (
            <div className="mt-5 grid gap-2">
              {[
                ["order", "Pembaruan permintaan", "Notifikasi saat permintaan baru masuk."],
                ["payment", "Pembaruan pembayaran", "Status DP dan pelunasan."],
                ["event", "Pengingat acara", "Pengingat jadwal dan tenggat acara."],
              ].map(([key, title, description]) => (
                <label key={key} className="flex items-center justify-between gap-3 rounded-[10px] border border-line bg-white p-4"><span><strong className="block text-[9px]">{title}</strong><small className="mt-1 block text-[8px] text-muted">{description}</small></span><input type="checkbox" defaultChecked className="size-4 accent-electric" /></label>
              ))}
              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="mt-2 h-10 w-fit rounded-[9px] border border-[#efc9c9] bg-[#fffafa] px-4 text-[10px] font-semibold text-[#963f3f] disabled:opacity-50"
              >
                {loggingOut ? "Keluar..." : "Keluar akun"}
              </button>
            </div>
          )}
        </section>
      )}

      {selectedRequest && (
        <div className="fixed inset-0 z-[70] grid place-items-end bg-navy/35 p-0 min-[621px]:place-items-center min-[621px]:p-5">
          <section role="dialog" aria-modal="true" aria-labelledby="request-detail-title" className="max-h-[94vh] w-full overflow-y-auto rounded-t-[16px] bg-white p-5 shadow-2xl min-[621px]:max-w-[720px] min-[621px]:rounded-[16px]">
            <div className="flex items-start justify-between gap-4">
              <div><p className="text-[8px] font-bold text-electric">{selectedRequest.id} · diterima {selectedRequest.received}</p><h2 id="request-detail-title" className="mt-1 text-[17px] font-bold">{selectedRequest.event}</h2></div>
              <button type="button" onClick={() => setSelectedRequest(null)} className="grid size-9 shrink-0 place-items-center rounded-full bg-canvas" aria-label="Tutup detail"><X size={16} /></button>
            </div>
            <div className="mt-5 grid gap-3 min-[621px]:grid-cols-2">
              {[
                ["Pemesan", `${selectedRequest.customer} · ${selectedRequest.contact}`],
                ["Acara", `${selectedRequest.eventType} · ${selectedRequest.guestCount} tamu`],
                ["Tanggal & lokasi", `${selectedRequest.eventDate} · ${selectedRequest.location}`],
                ["Vendor & layanan", `${selectedRequest.vendor} · ${selectedRequest.service}`],
                ["Paket", selectedRequest.package],
                ["Nilai penawaran", formatMoney(selectedRequest.total)],
                ["DP pada data demo", formatMoney(selectedRequest.dp)],
                ["Tenggat pelunasan", selectedRequest.deadline ?? "Ditentukan saat menerima permintaan"],
              ].map(([label, value]) => <div key={label} className="rounded-[9px] border border-line p-3"><p className="text-[7px] font-bold uppercase tracking-[.08em] text-muted">{label}</p><p className="mt-1 text-[9px] font-semibold leading-relaxed">{value}</p></div>)}
            </div>
            <div className="mt-3 rounded-[9px] bg-canvas p-4"><p className="text-[8px] font-bold">Kebutuhan & catatan khusus</p><p className="mt-2 text-[9px] leading-relaxed text-muted">{selectedRequest.requirements}</p></div>
            {selectedRequest.rejectionReason && <p className="mt-3 rounded-[8px] bg-[#fff4f4] p-3 text-[9px] text-[#963f3f]">Alasan penolakan: {selectedRequest.rejectionReason}</p>}
            <div className="mt-4 rounded-[9px] border border-line p-4">
              <p className="text-[8px] font-bold">Ringkasan pembayaran</p>
              <div className="mt-3 grid grid-cols-3 gap-3 text-[8px]"><div><p className="text-muted">Total</p><strong className="mt-1 block">{formatMoney(selectedRequest.total)}</strong></div><div><p className="text-muted">DP contoh</p><strong className="mt-1 block">{formatMoney(selectedRequest.dp)}</strong></div><div><p className="text-muted">Sisa</p><strong className="mt-1 block">{formatMoney(selectedRequest.total - selectedRequest.dp)}</strong></div></div>
              <p className="mt-3 text-[7px] leading-relaxed text-muted">Rasio DP pada data ini hanyalah contoh, bukan ketentuan pembayaran platform. Tenggat pelunasan ditentukan Partner.</p>
            </div>
            {selectedRequest.status === "Baru Masuk" && (
              <div className="mt-5 flex flex-wrap justify-end gap-2">
                <button type="button" onClick={() => openRequestAction("reject")} className="h-10 rounded-[9px] border border-[#eccaca] px-4 text-[9px] font-semibold text-[#963f3f]">Tolak permintaan</button>
                <button type="button" onClick={() => openRequestAction("accept")} className="h-10 rounded-[9px] bg-navy px-4 text-[9px] font-semibold text-white">Terima permintaan</button>
              </div>
            )}
          </section>
        </div>
      )}

      {requestAction && selectedRequest && (
        <div className="fixed inset-0 z-[90] grid place-items-center bg-navy/40 p-4">
          <section role="dialog" aria-modal="true" aria-labelledby="request-action-title" className="w-full max-w-[420px] rounded-[14px] bg-white p-5 shadow-2xl">
            <div className="flex items-start justify-between"><div><p className="text-[8px] text-muted">{selectedRequest.id}</p><h2 id="request-action-title" className="mt-1 text-[14px] font-bold">{requestAction === "accept" ? "Terima permintaan?" : "Tolak permintaan?"}</h2></div><button type="button" onClick={() => setRequestAction(null)} aria-label="Tutup konfirmasi" className="grid size-8 place-items-center rounded-full bg-canvas"><X size={15} /></button></div>
            <p className="mt-2 text-[9px] leading-relaxed text-muted">{requestAction === "accept" ? "Tentukan tenggat pelunasan untuk diteruskan ke pemesan. Status pembayaran hanya simulasi." : "Tuliskan alasan agar pemesan memahami keputusan Partner."}</p>
            {requestAction === "accept" ? (
              <label className="mt-4 grid gap-2 text-[9px] font-semibold">Tenggat pelunasan<input type="date" min={new Date().toISOString().slice(0,10)} value={deadline} onChange={(event) => setDeadline(event.target.value)} className="h-10 rounded-[8px] border border-line px-3 text-[10px] outline-none focus:border-electric" /></label>
            ) : (
              <label className="mt-4 grid gap-2 text-[9px] font-semibold">Alasan penolakan<textarea value={rejectionReason} onChange={(event) => setRejectionReason(event.target.value)} maxLength={300} placeholder="Jelaskan alasan secara singkat..." className="min-h-24 rounded-[8px] border border-line p-3 text-[9px] outline-none focus:border-electric" /><span className="text-[7px] font-normal text-muted">{rejectionReason.length}/300 karakter</span></label>
            )}
            {actionError && <p role="alert" className="mt-3 text-[8px] font-semibold text-[#a63d3d]">{actionError}</p>}
            <div className="mt-5 flex justify-end gap-2"><button type="button" onClick={() => setRequestAction(null)} className="h-9 rounded-[8px] border border-line px-3 text-[8px] font-semibold">Batal</button><button type="button" onClick={confirmRequestAction} className="h-9 rounded-[8px] bg-navy px-3 text-[8px] font-semibold text-white">{requestAction === "accept" ? "Konfirmasi terima" : "Konfirmasi penolakan"}</button></div>
          </section>
        </div>
      )}

      {eventToComplete && (
        <div className="fixed inset-0 z-[90] grid place-items-center bg-navy/40 p-4">
          <section role="dialog" aria-modal="true" className="w-full max-w-[380px] rounded-[14px] bg-white p-5 shadow-2xl">
            <h2 className="text-[14px] font-bold">Tandai acara selesai?</h2>
            <p className="mt-2 text-[9px] leading-relaxed text-muted">{eventToComplete.event} akan berubah menjadi selesai pada tampilan demo.</p>
            <div className="mt-5 flex justify-end gap-2"><button type="button" onClick={() => setEventToComplete(null)} className="h-9 rounded-[8px] border border-line px-3 text-[8px] font-semibold">Batal</button><button type="button" onClick={() => { setRequests((current) => current.map((request) => request.id === eventToComplete.id ? { ...request, status: "Selesai" } : request)); setEventToComplete(null); notify("Status acara diperbarui pada simulasi."); }} className="h-9 rounded-[8px] bg-navy px-3 text-[8px] font-semibold text-white">Ya, selesai</button></div>
          </section>
        </div>
      )}

      {selectedTransaction && (
        <div className="fixed inset-0 z-[90] grid place-items-center bg-navy/40 p-4">
          <section role="dialog" aria-modal="true" className="w-full max-w-[430px] rounded-[14px] bg-white p-5 shadow-2xl">
            <div className="flex items-start justify-between"><div><p className="text-[8px] text-muted">{selectedTransaction.id} · {selectedTransaction.requestId}</p><h2 className="mt-1 text-[16px] font-bold">{selectedTransaction.type}</h2></div><button type="button" onClick={() => setSelectedTransaction(null)} aria-label="Tutup detail transaksi" className="grid size-8 place-items-center rounded-full bg-canvas"><X size={15} /></button></div>
            <div className="mt-4 rounded-[10px] border border-line p-4">
              <p className="text-[8px] text-muted">Nominal demo</p><p className="mt-1 text-[21px] font-bold">{formatMoney(selectedTransaction.amount)}</p>
              <div className="mt-4 grid gap-3 border-t border-line pt-4 text-[8px]">
                <p className="flex justify-between"><span className="text-muted">Customer</span><strong>{selectedTransaction.customer}</strong></p>
                <p className="flex justify-between"><span className="text-muted">Acara</span><strong>{selectedTransaction.event}</strong></p>
                <p className="flex justify-between"><span className="text-muted">Tanggal</span><strong>{selectedTransaction.date}</strong></p>
                <p className="flex justify-between"><span className="text-muted">Status</span><Badge value={selectedTransaction.status === "Diterima" ? "DiterimaPembayaran" : "Menunggu"} /></p>
              </div>
            </div>
            {selectedTransaction.status === "Menunggu" && (
              <div className="mt-4 flex justify-end"><button type="button" onClick={() => { setTransactions((current) => current.map((transaction) => transaction.id === selectedTransaction.id ? { ...transaction, status: "Diterima", date: "Dicatat pada demo" } : transaction)); setSelectedTransaction(null); notify("Pembayaran ditandai diterima pada simulasi lokal."); }} className="h-9 rounded-[8px] bg-navy px-3 text-[8px] font-semibold text-white">Tandai diterima (demo)</button></div>
            )}
            <p className="mt-3 text-[7px] leading-relaxed text-muted">Jangan gunakan tombol demo sebagai bukti pembayaran. Tidak ada transaksi uang yang dijalankan.</p>
          </section>
        </div>
      )}
    </div>
  );
}
