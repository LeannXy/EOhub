"use client";

import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  CircleDollarSign,
  Download,
  Eye,
  MapPin,
  MoreVertical,
  Package,
  Pencil,
  Plus,
  Search,
  Send,
  Star,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { useState } from "react";

type Section =
  | "ringkasan"
  | "pesanan"
  | "layanan"
  | "kalender"
  | "pelanggan"
  | "keuangan"
  | "ulasan"
  | "profil";

type OrderAction = "accept" | "reject" | "start" | "complete";

const orderActionDetails: Record<
  OrderAction,
  { title: string; label: string; status: string; success: string }
> = {
  accept: {
    title: "Konfirmasi pesanan?",
    label: "Konfirmasi pesanan",
    status: "Dikonfirmasi",
    success: "Pesanan dikonfirmasi pada simulasi.",
  },
  reject: {
    title: "Tolak pesanan?",
    label: "Tolak pesanan",
    status: "Ditolak",
    success: "Pesanan ditolak pada simulasi.",
  },
  start: {
    title: "Mulai persiapan acara?",
    label: "Mulai persiapan",
    status: "Dalam Persiapan",
    success: "Pesanan masuk ke tahap persiapan.",
  },
  complete: {
    title: "Selesaikan pesanan?",
    label: "Tandai selesai",
    status: "Selesai",
    success: "Pesanan ditandai selesai.",
  },
};

const orders = [
  { id: "EO-2026-104", customer: "Rina & Bima", event: "Wedding Yogyakarta", service: "Dekorasi · Premium", date: "20 Des 2026", location: "The Westlake", value: 32500000, status: "Baru Masuk" },
  { id: "EO-2026-098", customer: "PT Nusantara", event: "Annual Gathering", service: "Dekorasi · Corporate", date: "12 Feb 2027", location: "Jakarta Convention Hall", value: 18000000, status: "Menunggu Konfirmasi" },
  { id: "EO-2026-084", customer: "Dimas Prasetyo", event: "Birthday Dinner", service: "Dekorasi · Essential", date: "8 Jan 2027", location: "Casa Grande", value: 9500000, status: "Sedang Diproses" },
  { id: "EO-2026-073", customer: "Alya Rahma", event: "Engagement", service: "Dekorasi · Standard", date: "18 Nov 2026", location: "Taman Heritage", value: 12000000, status: "Selesai" },
];

const transactions = [
  { id: "TX-8923A", name: "Rina & Bima", event: "Wedding Yogyakarta", date: "29 Nov 2026", milestone: "Pelunasan", amount: 32500000, method: "Transfer", status: "Paid" },
  { id: "TX-8923B", name: "PT Nusantara", event: "Annual Gathering", date: "1 Des 2026", milestone: "DP", amount: 9000000, method: "Virtual Account", status: "Pending" },
  { id: "TX-8923C", name: "Dimas Prasetyo", event: "Birthday Dinner", date: "22 Nov 2026", milestone: "Termin", amount: 4750000, method: "E-Wallet", status: "Partial" },
];

const budgetLines = [
  { project: "Wedding Yogyakarta", vendor: "Svara Event Atelier", sellingPrice: 32500000, cost: 19800000 },
  { project: "Annual Gathering", vendor: "Svara Event Atelier", sellingPrice: 15000000, cost: 10700000 },
];

const vendorPayouts = [
  { id: "PO-1204", partner: "Mawar Florist", project: "Wedding Yogyakarta", amount: 4500000, ready: true },
  { id: "PO-1208", partner: "Cahaya Rental", project: "Annual Gathering", amount: 7200000, ready: false },
];

const calendarEvents = [
  { id: "EO-2026-104", date: "2026-12-20", name: "Wedding Yogyakarta", customer: "Rina & Bima", time: "09.00–16.00", place: "The Westlake", status: "Terkonfirmasi" },
  { id: "EO-2026-084", date: "2026-12-20", name: "Birthday Dinner", customer: "Dimas Prasetyo", time: "14.00–19.00", place: "Casa Grande", status: "Tentatif" },
  { id: "EO-2026-098", date: "2027-02-12", name: "Annual Gathering", customer: "PT Nusantara", time: "10.00–18.00", place: "Jakarta Convention Hall", status: "Tentatif" },
  { id: "EO-2026-073", date: "2026-11-18", name: "Engagement", customer: "Alya Rahma", time: "15.00–21.00", place: "Taman Heritage", status: "Selesai" },
];

function getDateKey(year: number, month: number, day: number) {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

const statusClass: Record<string, string> = {
  "Baru Masuk": "bg-[#edf3ff] text-electric",
  "Menunggu Konfirmasi": "bg-[#fff4df] text-[#9a6500]",
  Dikonfirmasi: "bg-[#edf7ef] text-[#397247]",
  "Sedang Diproses": "bg-[#edf3ff] text-electric",
  "Dalam Persiapan": "bg-[#edf3ff] text-electric",
  Selesai: "bg-[#edf7ef] text-[#397247]",
  Terkonfirmasi: "bg-[#edf7ef] text-[#397247]",
  Tentatif: "bg-[#fff4df] text-[#9a6500]",
  Ditolak: "bg-[#fff0f0] text-[#b54b4b]",
  Aktif: "bg-[#edf7ef] text-[#397247]",
  Draf: "bg-canvas text-muted",
  Terverifikasi: "bg-[#edf7ef] text-[#397247]",
  Paid: "bg-[#edf7ef] text-[#397247]",
  Pending: "bg-[#fff4df] text-[#9a6500]",
  Partial: "bg-[#edf3ff] text-electric",
  Refunded: "bg-canvas text-muted",
  "Siap dicairkan": "bg-[#edf7ef] text-[#397247]",
  Dibayar: "bg-[#edf7ef] text-[#397247]",
  "Menunggu operasional": "bg-[#fff4df] text-[#9a6500]",
};

function Status({ value }: { value: string }) {
  return <span className={`inline-flex rounded-full px-2 py-1 text-[8px] font-bold ${statusClass[value] ?? "bg-canvas text-navy"}`}>{value}</span>;
}

function formatRupiah(value: number) {
  return `Rp${value.toLocaleString("id-ID")}`;
}

export default function VendorSection({
  activeSection,
  globalQuery,
}: {
  activeSection: Section;
  globalQuery: string;
}) {
  const [query, setQuery] = useState("");
  const [orderTab, setOrderTab] = useState("Semua");
  const [orderDetail, setOrderDetail] = useState<(typeof orders)[number] | null>(null);
  const [confirmAction, setConfirmAction] = useState<OrderAction | null>(null);
  const [toast, setToast] = useState("");
  const [orderStatuses, setOrderStatuses] = useState<Record<string, string>>(
    Object.fromEntries(orders.map((order) => [order.id, order.status]))
  );
  const [serviceList, setServiceList] = useState([
    { name: "Dekorasi Wedding", category: "Dekorasi", sellingPrice: 18000000, cost: 12000000, components: ["Dekorasi pelaminan", "Meja tamu", "Photo corner"], status: "Aktif" },
    { name: "Corporate Event Styling", category: "Dekorasi", sellingPrice: 24000000, cost: 16500000, components: ["Stage styling", "Lighting", "Signage"], status: "Aktif" },
    { name: "Backdrop & Photo Booth", category: "Fotografi", sellingPrice: 6500000, cost: 4200000, components: ["Backdrop", "Photo booth", "Operator"], status: "Draf" },
  ]);
  const [serviceModal, setServiceModal] = useState(false);
  const [serviceName, setServiceName] = useState("");
  const [serviceCategory, setServiceCategory] = useState("Dekorasi");
  const [servicePrice, setServicePrice] = useState("");
  const [serviceCost, setServiceCost] = useState("");
  const [serviceComponents, setServiceComponents] = useState("");
  const [editingServiceName, setEditingServiceName] = useState<string | null>(null);
  const [serviceError, setServiceError] = useState("");
  const [calendarDate, setCalendarDate] = useState(new Date(2026, 11, 1));
  const [selectedDay, setSelectedDay] = useState(20);
  const [blockedDates, setBlockedDates] = useState<string[]>(["2026-12-24", "2026-12-25"]);
  const [conversation, setConversation] = useState("rina");
  const [message, setMessage] = useState("");
  const [sentMessages, setSentMessages] = useState<string[]>([]);
  const [financeTab, setFinanceTab] = useState("Semua");
  const [financeStatus, setFinanceStatus] = useState("Semua");
  const [vendorPayoutStatuses, setVendorPayoutStatuses] = useState<Record<string, string>>(
    Object.fromEntries(
      vendorPayouts.map((payout) => [
        payout.id,
        payout.ready ? "Siap dicairkan" : "Menunggu operasional",
      ]),
    ),
  );
  const [transactionDetail, setTransactionDetail] = useState<(typeof transactions)[number] | null>(null);
  const [reviewReply, setReviewReply] = useState<Record<string, string>>({});
  const [profileEditing, setProfileEditing] = useState(false);
  const [settings, setSettings] = useState({ orders: true, payments: true, messages: true, marketing: false });

  const searchText = (query || globalQuery).trim().toLowerCase();
  const matches = (...values: (string | number)[]) =>
    !searchText || values.join(" ").toLowerCase().includes(searchText);
  const calendarYear = calendarDate.getFullYear();
  const calendarMonthIndex = calendarDate.getMonth();
  const calendarMonthLabel = calendarDate.toLocaleDateString("id-ID", {
    month: "long",
    year: "numeric",
  });
  const calendarDayCount = new Date(calendarYear, calendarMonthIndex + 1, 0).getDate();
  const calendarStartOffset =
    (new Date(calendarYear, calendarMonthIndex, 1).getDay() + 6) % 7;
  const calendarCells: (number | null)[] = [
    ...Array.from({ length: calendarStartOffset }, () => null),
    ...Array.from({ length: calendarDayCount }, (_, index) => index + 1),
  ];
  const selectedDateKey = getDateKey(calendarYear, calendarMonthIndex, selectedDay);
  const selectedEvents = calendarEvents.filter((event) => event.date === selectedDateKey);
  const selectedDateBlocked = blockedDates.includes(selectedDateKey);
  const totalSellingPrice = budgetLines.reduce((total, line) => total + line.sellingPrice, 0);
  const totalCost = budgetLines.reduce((total, line) => total + line.cost, 0);
  const projectedMargin = totalSellingPrice - totalCost;
  const newRequestOrders = orders.filter((order) =>
    ["Baru Masuk", "Menunggu Konfirmasi"].includes(orderStatuses[order.id]) &&
    matches(order.customer, order.event, order.service, order.id),
  );
  const confirmedEventsCount = Object.values(orderStatuses).filter((status) =>
    ["Dikonfirmasi", "Dalam Persiapan", "Sedang Diproses"].includes(status),
  ).length;
  const upcomingEvents = calendarEvents
    .filter((event) => event.status !== "Selesai")
    .slice(0, 3);
  const overviewStats = [
    {
      label: "Permintaan baru",
      value: String(newRequestOrders.length),
      detail: "Perlu ditinjau",
      icon: Package,
    },
    {
      label: "Pesanan terkonfirmasi",
      value: String(confirmedEventsCount),
      detail: "Sedang berjalan",
      icon: CheckCircle2,
    },
    {
      label: "Agenda mendatang",
      value: String(upcomingEvents.length),
      detail: "Jadwal terdaftar",
      icon: CalendarDays,
    },
    {
      label: "Pendapatan periode ini",
      value: formatRupiah(totalSellingPrice),
      detail: "Nilai proyek aktif",
      icon: CircleDollarSign,
      wide: true,
    },
  ];

  function moveCalendarMonth(offset: number) {
    setCalendarDate((current) => new Date(current.getFullYear(), current.getMonth() + offset, 1));
    setSelectedDay(1);
  }

  function toggleSelectedAvailability() {
    setBlockedDates((current) =>
      selectedDateBlocked
        ? current.filter((date) => date !== selectedDateKey)
        : [...current, selectedDateKey],
    );
    showToast(
      selectedDateBlocked
        ? "Tanggal ditandai tersedia."
        : "Tanggal ditandai tidak tersedia.",
    );
  }

  function exportFinanceReport() {
    const rows = [
      ["ID", "Pelanggan", "Proyek", "Tahap", "Tanggal", "Nominal", "Metode", "Status"],
      ...transactions.map((transaction) => [
        transaction.id,
        transaction.name,
        transaction.event,
        transaction.milestone,
        transaction.date,
        String(transaction.amount),
        transaction.method,
        transaction.status,
      ]),
    ];
    const csv = rows
      .map((row) =>
        row.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(","),
      )
      .join("\r\n");
    const file = new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" });
    const fileUrl = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = fileUrl;
    link.download = "laporan-keuangan-vendor.csv";
    link.click();
    URL.revokeObjectURL(fileUrl);
    showToast("Laporan CSV berhasil diunduh.");
  }

  function showToast(text: string) {
    setToast(text);
    window.setTimeout(() => setToast(""), 2600);
  }

  function saveService() {
    const sellingPrice = Number(servicePrice);
    const cost = Number(serviceCost);
    const components = serviceComponents
      .split(",")
      .map((component) => component.trim())
      .filter(Boolean);

    if (
      !serviceName.trim() ||
      !Number.isFinite(sellingPrice) ||
      sellingPrice <= 0 ||
      !Number.isFinite(cost) ||
      cost < 0 ||
      components.length === 0
    ) {
      setServiceError("Isi nama, komponen paket, harga jual, dan biaya dengan benar.");
      return;
    }

    const nextService = {
      name: serviceName.trim(),
      category: serviceCategory,
      sellingPrice,
      cost,
      components,
      status: "Aktif",
    };
    if (editingServiceName) {
      setServiceList((current) =>
        current.map((service) =>
          service.name === editingServiceName ? { ...nextService, status: service.status } : service,
        ),
      );
    } else {
      setServiceList((current) => [...current, nextService]);
    }
    setServiceModal(false);
    setServiceName("");
    setServicePrice("");
    setServiceCost("");
    setServiceComponents("");
    setEditingServiceName(null);
    setServiceError("");
    showToast(editingServiceName ? "Paket diperbarui pada simulasi." : "Paket ditambahkan pada simulasi.");
  }

  function openNewServiceForm() {
    setEditingServiceName(null);
    setServiceName("");
    setServiceCategory("Dekorasi");
    setServicePrice("");
    setServiceCost("");
    setServiceComponents("");
    setServiceError("");
    setServiceModal(true);
  }

  function openEditServiceForm(service: (typeof serviceList)[number]) {
    setEditingServiceName(service.name);
    setServiceName(service.name);
    setServiceCategory(service.category);
    setServicePrice(String(service.sellingPrice));
    setServiceCost(String(service.cost));
    setServiceComponents(service.components.join(", "));
    setServiceError("");
    setServiceModal(true);
  }

  const pageHeader = (
    <div className={`flex flex-col gap-4 min-[621px]:flex-row min-[621px]:items-end min-[621px]:justify-between ${activeSection === "ringkasan" ? "mb-8" : ""}`}>
      <div>
        {activeSection !== "ringkasan" && (
          <p className="text-[9px] font-bold uppercase tracking-[.16em] text-electric">
            Svara Event Atelier
          </p>
        )}
        <h1 className={activeSection === "ringkasan"
          ? "mt-1 text-[32px] font-bold leading-tight tracking-[-.03em] text-[#191c1e] min-[901px]:text-[48px]"
          : "mt-1 text-[28px] font-bold tracking-[-.04em] text-navy"}
        >
          {activeSection === "ringkasan"
            ? "Dashboard"
            : activeSection === "pesanan"
              ? "Pesanan"
              : activeSection === "layanan"
                ? "Layanan & Paket"
                : activeSection === "kalender"
                  ? "Kalender"
                  : activeSection === "pelanggan"
                    ? "Pelanggan & Pesan"
                    : activeSection === "keuangan"
                      ? "Keuangan"
                      : activeSection === "ulasan"
                        ? "Ulasan"
                        : "Profil & Pengaturan"}
        </h1>
        {activeSection === "ringkasan" && (
          <p className="mt-2 max-w-2xl text-[14px] leading-relaxed text-[#45464d] min-[621px]:text-[18px]">
            Selamat datang kembali, Svara. Berikut ringkasan operasional bisnis Anda.
          </p>
        )}
      </div>
      {activeSection !== "ringkasan" && (
        <label className="relative block min-[621px]:w-55">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-label={`Cari ${activeSection}`}
            placeholder="Cari..."
            className="h-10 w-full rounded-[9px] border border-line bg-white pl-9 pr-3 text-[10px] outline-none focus:border-electric"
          />
        </label>
      )}
    </div>
  );

  return (
    <div>
      {toast && (
        <div role="status" className="fixed bottom-5 right-5 z-80 rounded-[10px] bg-navy px-4 py-3 text-[10px] font-semibold text-white shadow-xl">
          {toast}
        </div>
      )}

      {pageHeader}

      {activeSection === "ringkasan" && (
        <section className="mt-6">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2"><Status value="Terverifikasi" /><span className="text-[11px] text-muted">Bisnis terverifikasi</span></div>
            <div className="flex gap-2">
              <button type="button" onClick={() => showToast("Pilih periode laporan dari filter.")} className="flex h-10 items-center gap-2 rounded-xl border border-[#c5c6ce] bg-white px-4 text-[11px] font-semibold text-navy">30 hari terakhir <ChevronDown size={14} /></button>
              <button type="button" onClick={exportFinanceReport} className="flex h-10 items-center gap-2 rounded-xl bg-electric px-4 text-[11px] font-semibold text-white transition-colors hover:bg-[#346cef]"><Download size={14} /> Ekspor CSV</button>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
            {overviewStats.map(({ label, value, detail, icon: Icon, wide }) => (
              <article key={label} className={`rounded-3xl border border-[#e6e8ea] bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md min-[621px]:p-6 ${wide ? "xl:col-span-2" : ""}`}>
                <div className="mb-5 flex items-center gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-electric/10 text-electric">
                    <Icon size={19} aria-hidden="true" />
                  </span>
                  <h2 className="text-[12px] font-semibold leading-tight text-[#45464d]">{label}</h2>
                </div>
                <p className={`font-bold leading-none text-[#191c1e] ${wide ? "text-[24px] min-[621px]:text-[30px]" : "text-[32px]"}`}>{value}</p>
                <p className="mt-3 text-[10px] text-muted">{detail}</p>
              </article>
            ))}

            <article className="flex items-center justify-between gap-4 rounded-3xl border border-[#e6e8ea] bg-white p-5 shadow-sm sm:col-span-2 xl:col-span-5 min-[621px]:p-6">
              <div className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-full bg-[#f8bd45]/20 text-[#ab7b00]">
                  <Star size={18} fill="currentColor" aria-hidden="true" />
                </span>
                <h2 className="text-[12px] font-semibold text-[#45464d]">Rating vendor</h2>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[32px] font-bold leading-none text-[#191c1e]">4.8</span>
                <span className="hidden text-[13px] text-muted min-[621px]:inline">/ 5.0</span>
                <div className="ml-1 flex gap-0.5 text-gold" aria-label="Rating 4,8 dari 5">
                  {[1, 2, 3, 4, 5].map((star) => <Star key={star} size={16} fill="none" aria-hidden="true" />)}
                </div>
              </div>
            </article>
          </div>

          <div className="mb-5 mt-12 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-[20px] font-bold tracking-[-.02em] text-[#191c1e] min-[621px]:text-[24px]">
              Perlu Tindakan: Permintaan Baru
            </h2>
            <Link href="/vendor/orders" className="inline-flex items-center gap-1 text-[12px] font-semibold text-electric hover:underline">
              Lihat semua <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>

          <div className="grid gap-4">
            {newRequestOrders.length > 0 ? newRequestOrders.slice(0, 3).map((order) => (
              <article key={order.id} className="rounded-3xl border border-[#e6e8ea] border-l-4 border-l-electric bg-white p-5 shadow-sm min-[621px]:p-8">
                <div className="flex flex-col gap-6 min-[901px]:flex-row min-[901px]:justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-3">
                      <Status value={orderStatuses[order.id]} />
                      <span className="text-[11px] text-muted">{order.customer} · {order.id}</span>
                    </div>
                    <h3 className="mt-4 text-[22px] font-bold leading-tight text-[#191c1e] min-[621px]:text-[28px]">
                      {order.event}
                    </h3>
                    <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                      <div className="flex items-start gap-3">
                        <MapPin size={18} className="mt-0.5 shrink-0 text-[#45464d]" aria-hidden="true" />
                        <div><p className="text-[11px] font-semibold text-[#45464d]">Lokasi</p><p className="mt-1 text-[13px] font-medium text-[#191c1e]">{order.location}</p></div>
                      </div>
                      <div className="flex items-start gap-3">
                        <CalendarDays size={18} className="mt-0.5 shrink-0 text-[#45464d]" aria-hidden="true" />
                        <div><p className="text-[11px] font-semibold text-[#45464d]">Tanggal acara</p><p className="mt-1 text-[13px] font-medium text-[#191c1e]">{order.date}</p></div>
                      </div>
                      <div className="flex items-start gap-3">
                        <Users size={18} className="mt-0.5 shrink-0 text-[#45464d]" aria-hidden="true" />
                        <div><p className="text-[11px] font-semibold text-[#45464d]">Kebutuhan</p><p className="mt-1 text-[13px] font-medium text-[#191c1e]">{order.service}</p></div>
                      </div>
                    </div>
                    <p className="mt-5 text-[14px] font-bold text-[#191c1e]">{formatRupiah(order.value)}</p>
                  </div>
                  <div className="grid w-full shrink-0 content-end gap-2 min-[901px]:w-64">
                    <button type="button" onClick={() => setOrderDetail(order)} className="flex h-11 items-center justify-center gap-2 rounded-xl bg-electric px-4 text-[11px] font-semibold text-white shadow-sm transition-colors hover:bg-[#346cef]">
                      Lihat Permintaan <ArrowRight size={15} aria-hidden="true" />
                    </button>
                    <div className="grid grid-cols-2 gap-2">
                      <button type="button" onClick={() => { setOrderDetail(order); setConfirmAction("accept"); }} className="min-h-11 rounded-lg bg-navy px-3 py-2 text-[10px] font-semibold text-white transition-colors hover:bg-[#0e1b35]">
                        Terima ketersediaan
                      </button>
                      <button type="button" onClick={() => { setOrderDetail(order); setConfirmAction("reject"); }} className="min-h-11 rounded-lg border border-[#c5c6ce] px-3 py-2 text-[10px] font-semibold text-[#191c1e] transition-colors hover:bg-[#f2f4f6]">
                        Tolak
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <Link href="/vendor/packages" className="flex min-h-10 items-center justify-center rounded-lg bg-[#e6e8ea] px-2 py-2 text-center text-[10px] font-medium text-[#191c1e] transition-colors hover:bg-[#dfe3e9]">
                        Kirim penawaran
                      </Link>
                      <Link href="/vendor/dashboard/pelanggan" className="flex min-h-10 items-center justify-center rounded-lg border border-[#c5c6ce] px-2 py-2 text-[10px] font-medium text-[#191c1e] transition-colors hover:bg-[#f2f4f6]">
                        Tanya
                      </Link>
                    </div>
                  </div>
                </div>
              </article>
            )) : (
              <div className="rounded-3xl border border-[#e6e8ea] bg-white px-6 py-10 text-center shadow-sm">
                <p className="text-[14px] font-semibold text-[#191c1e]">Tidak ada permintaan baru.</p>
                <p className="mt-1 text-[12px] text-muted">Permintaan yang perlu ditinjau akan muncul di sini.</p>
              </div>
            )}
          </div>

          <section className="mt-12">
            <div className="mb-5 flex items-center justify-between gap-4">
              <h2 className="text-[18px] font-bold text-[#191c1e] min-[621px]:text-[20px]">Agenda mendatang</h2>
              <Link href="/vendor/calendar" className="text-[11px] font-semibold text-electric hover:underline">Buka kalender</Link>
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              {upcomingEvents.map((event) => (
                <article key={event.id} className="rounded-3xl border border-[#e6e8ea] bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-[13px] font-bold text-[#191c1e]">{event.name}</h3>
                      <p className="mt-1 text-[11px] text-muted">{event.customer}</p>
                    </div>
                    <Status value={event.status} />
                  </div>
                  <p className="mt-4 flex items-center gap-2 text-[11px] text-[#45464d]">
                    <CalendarDays size={14} aria-hidden="true" /> {event.date} · {event.time}
                  </p>
                </article>
              ))}
            </div>
          </section>
        </section>
      )}

      {activeSection === "pesanan" && (
        <section className="mt-6">
          <div className="flex gap-2 overflow-x-auto border-b border-line">
            {["Semua", "Baru Masuk", "Menunggu Konfirmasi", "Dikonfirmasi", "Dalam Persiapan", "Selesai", "Ditolak"].map((tab) => (
              <button key={tab} type="button" onClick={() => setOrderTab(tab)} className={`shrink-0 border-b-2 px-3 pb-3 text-[9px] font-semibold ${orderTab === tab ? "border-electric text-electric" : "border-transparent text-muted"}`}>{tab}</button>
            ))}
          </div>
          <div className="mt-4 overflow-hidden rounded-xl border border-line bg-white">
            <div className="overflow-x-auto"><table className="w-full min-w-190 text-left"><thead><tr className="border-b border-line text-[8px] uppercase text-muted"><th className="px-5 py-3">Pelanggan</th><th className="py-3">Acara</th><th className="py-3">Tanggal</th><th className="py-3">Nilai</th><th className="py-3">Status</th><th className="py-3">Aksi</th></tr></thead><tbody>{orders.filter((order) => (orderTab === "Semua" || orderStatuses[order.id] === orderTab) && matches(order.customer, order.event, order.service, order.id)).map((order) => (
              <tr key={order.id} className="border-b border-[#f0f2f5] last:border-0 text-[9px]"><td className="px-5 py-4"><strong>{order.customer}</strong><p className="mt-1 text-[8px] text-muted">{order.id}</p></td><td className="py-4"><strong>{order.event}</strong><p className="mt-1 text-[8px] text-muted">{order.service}</p></td><td className="py-4">{order.date}</td><td className="py-4 font-semibold">{formatRupiah(order.value)}</td><td className="py-4"><Status value={orderStatuses[order.id]} /></td><td className="py-4"><button type="button" onClick={() => setOrderDetail(order)} className="mr-2 text-electric">Detail</button><button type="button" aria-label={`Lainnya untuk ${order.id}`} className="text-muted"><MoreVertical size={14} /></button></td></tr>
            ))}</tbody></table></div>
          </div>
        </section>
      )}

      {activeSection === "layanan" && (
        <section className="mt-6">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <p className="max-w-130 text-[9px] leading-relaxed text-muted">
              Susun paket dari komponen internal dan sub-vendor. Harga jual, biaya modal,
              dan margin ditampilkan agar setiap penawaran terukur.
            </p>
            <button type="button" onClick={openNewServiceForm} className="flex h-10 items-center gap-2 rounded-[9px] bg-navy px-4 text-[10px] font-semibold text-white"><Plus size={14} /> Tambah paket</button>
          </div>
          <div className="grid gap-3">
            {serviceList.filter((service) => matches(service.name, service.category, service.status)).map((service) => (
              <article key={service.name} className="grid gap-4 rounded-xl border border-line bg-white p-4 min-[621px]:grid-cols-[64px_1fr_auto] min-[621px]:items-start">
                <div className="grid size-14 place-items-center rounded-[10px] bg-canvas text-navy"><Package size={22} /></div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2"><h2 className="text-[12px] font-bold">{service.name}</h2><Status value={service.status} /><span className="rounded-full bg-canvas px-2 py-1 text-[8px] text-muted">{service.category}</span></div>
                  <p className="mt-2 text-[9px] text-muted">Komponen paket</p>
                  <div className="mt-1 flex flex-wrap gap-1.5">
                    {service.components.map((component) => <span key={component} className="rounded-full border border-line px-2 py-1 text-[8px] text-muted">{component}</span>)}
                  </div>
                  <div className="mt-4 grid grid-cols-3 gap-2">
                    <div className="rounded-lg bg-canvas p-2"><p className="text-[7px] text-muted">Harga jual</p><p className="mt-1 text-[9px] font-bold">{formatRupiah(service.sellingPrice)}</p></div>
                    <div className="rounded-lg bg-canvas p-2"><p className="text-[7px] text-muted">Biaya modal</p><p className="mt-1 text-[9px] font-bold">{formatRupiah(service.cost)}</p></div>
                    <div className={`rounded-lg p-2 ${service.sellingPrice - service.cost >= 0 ? "bg-[#edf7ef] text-[#397247]" : "bg-[#fff0f0] text-[#b54b4b]"}`}><p className="text-[7px] opacity-80">Margin</p><p className="mt-1 text-[9px] font-bold">{formatRupiah(service.sellingPrice - service.cost)}</p></div>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 min-[621px]:justify-end">
                  <button type="button" onClick={() => showToast(`Pratinjau ${service.name}`)} className="grid size-9 place-items-center rounded-lg border border-line" aria-label={`Pratinjau ${service.name}`}><Eye size={14} /></button>
                  <button type="button" onClick={() => openEditServiceForm(service)} className="grid size-9 place-items-center rounded-lg border border-line" aria-label={`Edit ${service.name}`}><Pencil size={14} /></button>
                  <button type="button" onClick={() => { setServiceList((current) => current.map((item) => item.name === service.name ? { ...item, status: item.status === "Aktif" ? "Draf" : "Aktif" } : item)); showToast(service.status === "Aktif" ? "Paket disimpan sebagai draf." : "Paket diterbitkan pada simulasi."); }} className="h-9 rounded-lg border border-line px-3 text-[8px] font-semibold">{service.status === "Aktif" ? "Jadikan draf" : "Terbitkan"}</button>
                  <button type="button" onClick={() => { setServiceList((current) => current.filter((item) => item.name !== service.name)); showToast("Paket dihapus dari simulasi."); }} className="grid size-9 place-items-center rounded-lg border border-line text-[#b54b4b]" aria-label={`Hapus ${service.name}`}><Trash2 size={14} /></button>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {activeSection === "kalender" && (
        <section className="mt-6 grid gap-5 min-[901px]:grid-cols-[1fr_280px]">
          <article className="rounded-xl border border-line bg-white p-4 min-[621px]:p-5">
            <div className="flex items-center justify-between">
              <button type="button" onClick={() => moveCalendarMonth(-1)} className="grid size-9 place-items-center rounded-lg border border-line" aria-label="Bulan sebelumnya"><ArrowLeft size={14} /></button>
              <h2 className="text-[13px] font-bold capitalize">{calendarMonthLabel}</h2>
              <button type="button" onClick={() => moveCalendarMonth(1)} className="grid size-9 place-items-center rounded-lg border border-line" aria-label="Bulan berikutnya"><ArrowRight size={14} /></button>
            </div>
            <div className="mt-5 grid grid-cols-7 gap-1 text-center">
              {["Sen","Sel","Rab","Kam","Jum","Sab","Min"].map((day) => <span key={day} className="py-2 text-[8px] font-bold text-muted">{day}</span>)}
              {calendarCells.map((day, index) => {
                if (day === null) return <span key={`empty-${index}`} aria-hidden="true" />;
                const dateKey = getDateKey(calendarYear, calendarMonthIndex, day);
                const events = calendarEvents.filter((event) => event.date === dateKey);
                const blocked = blockedDates.includes(dateKey);
                const selected = selectedDay === day;
                return (
                  <button
                    key={day}
                    type="button"
                    aria-label={`${day} ${calendarMonthLabel}${events.length > 1 ? ", bentrok jadwal" : ""}${blocked ? ", tidak tersedia" : ""}`}
                    aria-pressed={selected}
                    onClick={() => setSelectedDay(day)}
                    className={`relative aspect-square min-h-10 rounded-lg text-[9px] ${
                      selected
                        ? "bg-navy text-white"
                        : blocked
                          ? "bg-[#fff0f0] text-[#b54b4b]"
                          : events.length
                            ? "bg-[#edf3ff] text-electric"
                            : "hover:bg-canvas"
                    }`}
                  >
                    {day}
                    {(events.length > 0 || blocked) && (
                      <span className={`absolute bottom-1 left-1/2 size-1 -translate-x-1/2 rounded-full ${
                        events.length > 1 ? "bg-[#b54b4b]" : blocked ? "bg-[#b54b4b]" : "bg-electric"
                      }`} />
                    )}
                  </button>
                );
              })}
            </div>
            <div className="mt-4 flex flex-wrap gap-4 border-t border-line pt-4 text-[8px] text-muted">
              <span className="flex items-center gap-1.5"><i className="size-2 rounded-full bg-electric" /> Ada acara</span>
              <span className="flex items-center gap-1.5"><i className="size-2 rounded-full bg-[#b54b4b]" /> Bentrok / tidak tersedia</span>
            </div>
          </article>
          <aside className="grid content-start gap-3">
            <article className="rounded-xl border border-line bg-white p-4">
              <p className="text-[8px] uppercase tracking-[.12em] text-muted">Jadwal tanggal</p>
              <h2 className="mt-2 text-[18px] font-bold">{selectedDay} {calendarMonthLabel}</h2>
              {selectedEvents.length > 1 && (
                <p role="status" className="mt-3 rounded-lg bg-[#fff0f0] px-3 py-2 text-[8px] font-bold text-[#b54b4b]">
                  Bentrok: ada {selectedEvents.length} acara pada tanggal ini.
                </p>
              )}
              {selectedEvents.length ? (
                <div className="mt-3 grid gap-2">
                  {selectedEvents.map((event) => (
                    <div key={event.id} className="rounded-lg bg-canvas p-3">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-[10px] font-bold">{event.name}</p>
                        <Status value={event.status} />
                      </div>
                      <p className="mt-1 text-[8px] text-muted">{event.customer} · {event.id}</p>
                      <p className="mt-1 text-[8px] text-muted">{event.time} · {event.place}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-3 text-[9px] text-muted">
                  {selectedDateBlocked ? "Tanggal ini ditandai tidak tersedia." : "Belum ada acara pada tanggal ini."}
                </p>
              )}
            </article>
            <button type="button" onClick={toggleSelectedAvailability} className={`h-10 rounded-[9px] border bg-white text-[9px] font-semibold ${selectedDateBlocked ? "border-[#cfe6d3] text-[#397247]" : "border-line"}`}>
              {selectedDateBlocked ? "Aktifkan ketersediaan" : "Tandai tidak tersedia"}
            </button>
          </aside>
        </section>
      )}

      {activeSection === "pelanggan" && (
        <section className="mt-6 grid overflow-hidden rounded-xl border border-line bg-white min-[621px]:grid-cols-[220px_1fr]">
          <aside className="border-b border-line p-3 min-[621px]:border-b-0 min-[621px]:border-r">
            {[
              ["rina", "Rina & Bima", "Konfirmasi dekorasi sebelum Jumat", "12m"],
              ["nusantara", "PT Nusantara", "Konfirmasi kebutuhan venue dan catering", "1h"],
            ].filter((item) => matches(...item)).map(([id, name, preview, time]) => (
              <button key={id} type="button" onClick={() => setConversation(id)} className={`w-full rounded-[9px] px-3 py-3 text-left ${conversation === id ? "bg-[#edf3ff]" : "hover:bg-canvas"}`}><div className="flex justify-between"><strong className="text-[10px]">{name}</strong><span className="text-[8px] text-muted">{time}</span></div><p className="mt-1 truncate text-[9px] text-muted">{preview}</p></button>
            ))}
          </aside>
          <div className="min-h-100 p-4 min-[621px]:p-5">
            <div className="flex items-center justify-between border-b border-line pb-4"><div className="flex items-center gap-3"><span className="grid size-9 place-items-center rounded-full bg-navy text-[9px] font-bold text-white">{conversation === "rina" ? "RB" : "PN"}</span><div><h2 className="text-[11px] font-bold">{conversation === "rina" ? "Rina & Bima" : "PT Nusantara"}</h2><p className="mt-0.5 text-[8px] text-muted">{conversation === "rina" ? "Wedding Yogyakarta" : "Annual Gathering"}</p></div></div><button type="button" onClick={() => showToast("Pesanan terkait dibuka.")} className="text-[8px] font-semibold text-electric">Lihat pesanan</button></div>
            <div className="mt-5 grid gap-3">
              <p className="max-w-82.5 rounded-xl rounded-tl-none bg-canvas p-3 text-[10px] leading-relaxed">{conversation === "rina" ? "Apakah palet sage dan putih masih tersedia untuk tanggal acara?" : "Bisakah kirim rincian layanan untuk acara perusahaan?"}</p>
              {sentMessages.map((text, index) => <p key={index} className="ml-auto max-w-82.5 rounded-xl rounded-tr-none bg-navy p-3 text-[10px] leading-relaxed text-white">{text}</p>)}
            </div>
            <div className="mt-8 flex gap-2"><input value={message} onChange={(event) => setMessage(event.target.value)} aria-label="Tulis pesan" placeholder="Tulis pesan..." className="h-10 min-w-0 flex-1 rounded-[9px] border border-line px-3 text-[10px] outline-none focus:border-electric" /><button type="button" aria-label="Kirim pesan" onClick={() => { if (!message.trim()) return; setSentMessages((current) => [...current, message.trim()]); setMessage(""); showToast("Pesan ditambahkan pada simulasi."); }} className="grid size-10 place-items-center rounded-[9px] bg-navy text-white"><Send size={14} /></button></div>
          </div>
        </section>
      )}

      {activeSection === "keuangan" && (
        <section className="mt-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-[9px] font-bold uppercase tracking-[.14em] text-electric">Finance operations</p>
              <h2 className="mt-1 text-[16px] font-bold">Kesehatan anggaran</h2>
            </div>
            <button type="button" onClick={exportFinanceReport} className="flex h-9 items-center gap-2 rounded-lg border border-line bg-white px-3 text-[9px] font-semibold"><Download size={13} /> Unduh CSV</button>
          </div>

          <div className="mt-4 grid gap-3 min-[621px]:grid-cols-3">
            <article className="rounded-xl border border-line bg-white p-4"><p className="text-[8px] text-muted">Total nilai jual</p><p className="mt-2 text-[20px] font-bold">{formatRupiah(totalSellingPrice)}</p><p className="mt-1 text-[8px] text-muted">Anggaran proyek aktif</p></article>
            <article className="rounded-xl border border-line bg-white p-4"><p className="text-[8px] text-muted">Total biaya modal</p><p className="mt-2 text-[20px] font-bold">{formatRupiah(totalCost)}</p><p className="mt-1 text-[8px] text-muted">Termasuk biaya mitra</p></article>
            <article className={`rounded-xl border p-4 ${projectedMargin >= 0 ? "border-[#cfe6d3] bg-[#edf7ef] text-[#397247]" : "border-[#efc9c9] bg-[#fff0f0] text-[#b54b4b]"}`}><p className="text-[8px] opacity-80">Proyeksi margin</p><p className="mt-2 text-[20px] font-bold">{formatRupiah(projectedMargin)}</p><p className="mt-1 text-[8px] opacity-80">Nilai jual dikurangi biaya modal</p></article>
          </div>

          <div className="mt-5 overflow-hidden rounded-xl border border-line bg-white">
            <div className="border-b border-line px-5 py-4"><h3 className="text-[12px] font-bold">Line item anggaran</h3><p className="mt-1 text-[8px] text-muted">Nilai jual, biaya, dan margin per proyek/vendor.</p></div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-162.5 text-left">
                <thead><tr className="border-b border-line text-[8px] uppercase text-muted"><th className="px-5 py-3">Proyek</th><th className="py-3">Vendor</th><th className="py-3">Harga jual</th><th className="py-3">Biaya modal</th><th className="py-3">Margin</th></tr></thead>
                <tbody>{budgetLines.filter((line) => matches(line.project, line.vendor)).map((line) => (
                  <tr key={line.project} className="border-b border-[#f0f2f5] last:border-0 text-[9px]"><td className="px-5 py-4 font-semibold">{line.project}</td><td className="py-4">{line.vendor}</td><td className="py-4">{formatRupiah(line.sellingPrice)}</td><td className="py-4">{formatRupiah(line.cost)}</td><td className="py-4 font-bold text-[#397247]">{formatRupiah(line.sellingPrice - line.cost)}</td></tr>
                ))}</tbody>
              </table>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex gap-2 overflow-x-auto">{["Semua", "Pembayaran Masuk", "Menunggu"].map((tab) => <button key={tab} type="button" onClick={() => setFinanceTab(tab)} className={`h-9 shrink-0 rounded-lg px-3 text-[9px] font-semibold ${financeTab === tab ? "bg-navy text-white" : "border border-line bg-white"}`}>{tab}</button>)}</div>
            <select value={financeStatus} onChange={(event) => setFinanceStatus(event.target.value)} aria-label="Filter status pembayaran" className="h-9 rounded-lg border border-line bg-white px-3 text-[9px]"><option>Semua</option><option>Paid</option><option>Pending</option><option>Partial</option></select>
          </div>
          <div className="mt-4 overflow-hidden rounded-xl border border-line bg-white">
            <div className="border-b border-line px-5 py-4"><h3 className="text-[12px] font-bold">Pembayaran pelanggan</h3><p className="mt-1 text-[8px] text-muted">Pantau DP, termin, dan pelunasan per acara.</p></div>
            <div className="overflow-x-auto"><table className="w-full min-w-210 text-left"><thead><tr className="border-b border-line text-[8px] uppercase text-muted"><th className="px-5 py-3">ID</th><th className="py-3">Pelanggan / Acara</th><th className="py-3">Tahap</th><th className="py-3">Tanggal</th><th className="py-3">Nominal</th><th className="py-3">Metode</th><th className="py-3">Status</th><th className="py-3">Aksi</th></tr></thead><tbody>{transactions.filter((item) => (financeStatus === "Semua" || item.status === financeStatus) && (financeTab === "Semua" || (financeTab === "Pembayaran Masuk" ? item.status === "Paid" : item.status !== "Paid")) && matches(item.id, item.name, item.event, item.milestone)).map((item) => (
              <tr key={item.id} className="border-b border-[#f0f2f5] last:border-0 text-[9px]"><td className="px-5 py-4 font-semibold">{item.id}</td><td className="py-4"><strong>{item.name}</strong><p className="mt-1 text-[8px] text-muted">{item.event}</p></td><td className="py-4">{item.milestone}</td><td className="py-4">{item.date}</td><td className="py-4 font-bold">{formatRupiah(item.amount)}</td><td className="py-4">{item.method}</td><td className="py-4"><Status value={item.status} /></td><td className="py-4"><button type="button" onClick={() => setTransactionDetail(item)} className="text-electric">Detail</button></td></tr>
            ))}</tbody></table></div>
          </div>

          <section className="mt-5 rounded-xl border border-line bg-white">
            <div className="border-b border-line px-5 py-4"><h3 className="text-[12px] font-bold">Antrean pembayaran mitra</h3><p className="mt-1 text-[8px] text-muted">Pencairan dapat dicatat setelah pekerjaan operasional selesai.</p></div>
            <div className="grid gap-2 p-3">
              {vendorPayouts.map((payout) => {
                const status = vendorPayoutStatuses[payout.id];
                return (
                  <article key={payout.id} className="flex flex-col gap-3 rounded-[9px] border border-line p-3 min-[621px]:flex-row min-[621px]:items-center min-[621px]:justify-between">
                    <div><p className="text-[10px] font-bold">{payout.partner}</p><p className="mt-1 text-[8px] text-muted">{payout.id} · {payout.project}</p><p className="mt-1 text-[9px] font-semibold">{formatRupiah(payout.amount)}</p></div>
                    <div className="flex items-center gap-2"><Status value={status} /><button type="button" disabled={status !== "Siap dicairkan"} onClick={() => { setVendorPayoutStatuses((current) => ({ ...current, [payout.id]: "Dibayar" })); showToast(`Pencairan ${payout.partner} dicatat pada simulasi.`); }} className="h-9 rounded-lg border border-line px-3 text-[8px] font-semibold disabled:cursor-not-allowed disabled:opacity-40">Catat pencairan</button></div>
                  </article>
                );
              })}
            </div>
          </section>
        </section>
      )}

      {activeSection === "ulasan" && (
        <section className="mt-6 grid gap-5 min-[901px]:grid-cols-[240px_1fr]">
          <aside className="h-fit rounded-xl border border-line bg-white p-5"><p className="text-[9px] text-muted">Rating rata-rata</p><p className="mt-2 text-[34px] font-bold">4.8</p><div className="mt-2 flex text-gold">{[1,2,3,4,5].map((star) => <Star key={star} size={14} fill="currentColor" />)}</div><p className="mt-3 text-[9px] text-muted">32 ulasan demo</p></aside>
          <div className="grid gap-3">{[
            ["Rina & Bima", "Dekorasi Wedding · Premium", "Desainnya rapi dan tim datang tepat waktu.", "5", "0"],
            ["Dimas Prasetyo", "Backdrop & Photo Booth", "Hasil sesuai brief, komunikasinya responsif.", "4", "1"],
          ].filter((item) => matches(...item)).map(([name, service, review, rating]) => (
            <article key={name} className="rounded-xl border border-line bg-white p-5"><div className="flex items-start justify-between"><div><h2 className="text-[12px] font-bold">{name}</h2><p className="mt-1 text-[8px] text-muted">{service}</p></div><div className="flex items-center gap-1 text-gold"><Star size={13} fill="currentColor" /><strong className="text-[10px] text-navy">{rating}</strong></div></div><p className="mt-4 text-[10px] leading-relaxed text-muted">{review}</p>{reviewReply[name] ? <p className="mt-4 rounded-lg bg-canvas p-3 text-[9px]"><strong>Balasan Svara:</strong> {reviewReply[name]}</p> : <div className="mt-4 flex gap-2"><input value={reviewReply[name] ?? ""} onChange={(event) => setReviewReply((current) => ({ ...current, [name]: event.target.value }))} aria-label={`Balas ulasan ${name}`} placeholder="Tulis balasan..." className="h-9 min-w-0 flex-1 rounded-lg border border-line px-3 text-[9px] outline-none" /><button type="button" onClick={() => showToast("Balasan ulasan ditambahkan.")} className="h-9 rounded-lg bg-navy px-3 text-[9px] font-semibold text-white">Balas</button></div>}</article>
          ))}</div>
        </section>
      )}

      {activeSection === "profil" && (
        <section className="mt-6 grid gap-5 min-[901px]:grid-cols-[220px_1fr]">
          <aside className="h-fit rounded-xl border border-line bg-white p-5"><span className="grid size-16 place-items-center rounded-[14px] bg-navy text-[16px] font-bold text-white">SA</span><h2 className="mt-4 text-[14px] font-bold">Svara Event Atelier</h2><p className="mt-1 text-[9px] text-muted">Vendor terverifikasi</p><Status value="Terverifikasi" /></aside>
          <div className="rounded-xl border border-line bg-white">
            <div className="flex items-center justify-between border-b border-line px-5 py-4"><div><h2 className="text-[13px] font-bold">Profil bisnis</h2><p className="mt-1 text-[9px] text-muted">Informasi yang ditampilkan pada profil vendor.</p></div><button type="button" onClick={() => setProfileEditing((current) => !current)} className="h-9 rounded-lg border border-line px-3 text-[9px] font-semibold">{profileEditing ? "Selesai" : "Edit profil"}</button></div>
            <div className="grid gap-4 p-5 min-[621px]:grid-cols-2"><label className="grid gap-2 text-[10px] font-semibold">Nama bisnis<input defaultValue="Svara Event Atelier" disabled={!profileEditing} className="h-11 rounded-[9px] border border-line px-3 text-[11px] disabled:bg-canvas" /></label><label className="grid gap-2 text-[10px] font-semibold">Kategori jasa<select disabled={!profileEditing} className="h-11 rounded-[9px] border border-line px-3 text-[11px] disabled:bg-canvas"><option>Dekorasi</option><option>Wedding Planner</option><option>Fotografi</option></select></label><label className="grid gap-2 text-[10px] font-semibold">Email bisnis<input defaultValue="hello@svara.co" disabled={!profileEditing} className="h-11 rounded-[9px] border border-line px-3 text-[11px] disabled:bg-canvas" /></label><label className="grid gap-2 text-[10px] font-semibold">Nomor WhatsApp<input defaultValue="0812 8833 4477" disabled={!profileEditing} className="h-11 rounded-[9px] border border-line px-3 text-[11px] disabled:bg-canvas" /></label></div>
            <div className="border-t border-line p-5"><h3 className="text-[11px] font-bold">Preferensi notifikasi</h3><div className="mt-3 grid gap-2">{[
              ["orders","Pesanan baru"],["payments","Pembayaran"],["messages","Pesan pelanggan"],["marketing","Rekomendasi EOHub"]
            ].map(([key,label]) => <label key={key} className="flex items-center justify-between rounded-[9px] border border-line px-3 py-3 text-[9px]"><span>{label}</span><input type="checkbox" checked={settings[key as keyof typeof settings]} onChange={(event) => setSettings((current) => ({ ...current, [key]: event.target.checked }))} className="size-4 accent-electric" /></label>)}</div></div>
          </div>
        </section>
      )}

      {orderDetail && !confirmAction && (
        <div className="fixed inset-0 z-70 grid place-items-end bg-navy/35 p-0 min-[621px]:place-items-center min-[621px]:p-5">
          <section className="max-h-[92vh] w-full overflow-y-auto rounded-t-2xl bg-white p-5 shadow-2xl min-[621px]:max-w-170 min-[621px]:rounded-2xl">
            <div className="flex items-start justify-between"><div><p className="text-[8px] font-bold text-electric">{orderDetail.id}</p><h2 className="mt-1 text-[18px] font-bold">{orderDetail.event}</h2></div><button type="button" onClick={() => setOrderDetail(null)} className="grid size-9 place-items-center rounded-full bg-canvas" aria-label="Tutup detail pesanan"><X size={17} /></button></div>
            <div className="mt-5 grid gap-3 min-[621px]:grid-cols-2">{[
              ["Pelanggan", orderDetail.customer],
              ["Layanan", orderDetail.service],
              ["Tanggal", orderDetail.date],
              ["Lokasi", orderDetail.location],
              ["Nilai pesanan", formatRupiah(orderDetail.value)],
              ["Status", orderStatuses[orderDetail.id]],
            ].map(([label,value]) => <div key={label} className="rounded-[9px] border border-line p-3"><p className="text-[8px] text-muted">{label}</p><p className="mt-1 text-[10px] font-bold">{value}</p></div>)}</div>
            <div className="mt-4 rounded-[9px] bg-canvas p-3"><p className="text-[8px] font-bold">Catatan pelanggan</p><p className="mt-1 text-[9px] leading-relaxed text-muted">Butuh palet sage dan putih, setup selesai sebelum 15.00, serta ruang untuk photographer corner.</p></div>
            <section className="mt-5" aria-label="Alur status pesanan">
              <p className="mb-3 text-[8px] font-bold uppercase tracking-widest text-muted">Alur pesanan</p>
              <ol className="grid grid-cols-2 gap-2 min-[621px]:grid-cols-4">
                {["Permintaan", "Dikonfirmasi", "Dalam Persiapan", "Selesai"].map((step, index) => {
                  const currentStatus = orderStatuses[orderDetail.id];
                  const currentIndex =
                    currentStatus === "Baru Masuk" || currentStatus === "Menunggu Konfirmasi"
                      ? 0
                      : currentStatus === "Dikonfirmasi"
                        ? 1
                        : currentStatus === "Dalam Persiapan"
                          ? 2
                          : currentStatus === "Selesai"
                            ? 3
                            : -1;
                  const done = index <= currentIndex;
                  return (
                    <li key={step} className={`flex items-center gap-2 rounded-lg px-2 py-2 text-[8px] ${done ? "bg-[#edf7ef] text-[#397247]" : "bg-canvas text-muted"}`}>
                      <CheckCircle2 size={13} aria-hidden="true" />
                      {step}
                    </li>
                  );
                })}
              </ol>
              {orderStatuses[orderDetail.id] === "Ditolak" && (
                <p className="mt-2 text-[9px] font-semibold text-[#b54b4b]">Permintaan ini ditolak.</p>
              )}
            </section>
            {["Baru Masuk", "Menunggu Konfirmasi"].includes(orderStatuses[orderDetail.id]) && (
              <div className="mt-5 flex justify-end gap-2">
                <button type="button" onClick={() => setConfirmAction("reject")} className="h-10 rounded-[9px] border border-[#efc9c9] px-4 text-[9px] font-semibold text-[#963f3f]">Tolak</button>
                <button type="button" onClick={() => setConfirmAction("accept")} className="h-10 rounded-[9px] bg-navy px-4 text-[9px] font-semibold text-white">Konfirmasi pesanan</button>
              </div>
            )}
            {orderStatuses[orderDetail.id] === "Dikonfirmasi" && (
              <div className="mt-5 flex justify-end">
                <button type="button" onClick={() => setConfirmAction("start")} className="h-10 rounded-[9px] bg-navy px-4 text-[9px] font-semibold text-white">Mulai persiapan</button>
              </div>
            )}
            {orderStatuses[orderDetail.id] === "Dalam Persiapan" && (
              <div className="mt-5 flex justify-end">
                <button type="button" onClick={() => setConfirmAction("complete")} className="h-10 rounded-[9px] bg-navy px-4 text-[9px] font-semibold text-white">Tandai selesai</button>
              </div>
            )}
          </section>
        </div>
      )}

      {confirmAction && orderDetail && (
        <div className="fixed inset-0 z-90 grid place-items-center bg-navy/35 p-5">
          <section className="w-full max-w-95 rounded-[14px] bg-white p-5">
            <h2 className="text-[14px] font-bold">{orderActionDetails[confirmAction].title}</h2>
            <p className="mt-2 text-[10px] leading-relaxed text-muted">
              Status pesanan {orderDetail.id} akan diperbarui pada prototipe ini.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setConfirmAction(null)} className="h-9 rounded-lg border border-line px-3 text-[9px] font-semibold">Batal</button>
              <button
                type="button"
                onClick={() => {
                  const action = orderActionDetails[confirmAction];
                  setOrderStatuses((current) => ({ ...current, [orderDetail.id]: action.status }));
                  setConfirmAction(null);
                  setOrderDetail(null);
                  showToast(action.success);
                }}
                className="h-9 rounded-lg bg-navy px-3 text-[9px] font-semibold text-white"
              >
                {orderActionDetails[confirmAction].label}
              </button>
            </div>
          </section>
        </div>
      )}

      {serviceModal && (
        <div className="fixed inset-0 z-90 grid place-items-center bg-navy/35 p-4">
          <section role="dialog" aria-modal="true" aria-labelledby="service-dialog-title" className="max-h-[90vh] w-full max-w-120 overflow-y-auto rounded-[14px] bg-white p-5">
            <div className="flex items-center justify-between"><h2 id="service-dialog-title" className="text-[14px] font-bold">{editingServiceName ? "Edit paket" : "Tambah paket layanan"}</h2><button type="button" onClick={() => setServiceModal(false)} className="grid size-9 place-items-center rounded-full bg-canvas" aria-label="Tutup form layanan"><X size={16} /></button></div>
            <div className="mt-5 grid gap-3">
              <label className="grid gap-2 text-[10px] font-semibold">Nama paket<input value={serviceName} onChange={(event) => setServiceName(event.target.value)} placeholder="Contoh: Wedding Essential" className="h-11 rounded-[9px] border border-line px-3 text-[11px] font-normal" /></label>
              <label className="grid gap-2 text-[10px] font-semibold">Kategori<select value={serviceCategory} onChange={(event) => setServiceCategory(event.target.value)} className="h-11 rounded-[9px] border border-line bg-white px-3 text-[11px] font-normal"><option>Dekorasi</option><option>Fotografi</option><option>Katering</option><option>Entertainment</option></select></label>
              <label className="grid gap-2 text-[10px] font-semibold">Komponen layanan (pisahkan dengan koma)<textarea value={serviceComponents} onChange={(event) => setServiceComponents(event.target.value)} rows={2} placeholder="Pelaminan, florist, lighting" className="rounded-[9px] border border-line px-3 py-2 text-[11px] font-normal" /></label>
              <div className="grid gap-3 min-[621px]:grid-cols-2">
                <label className="grid gap-2 text-[10px] font-semibold">Harga jual (Rp)<input type="number" min="1" value={servicePrice} onChange={(event) => setServicePrice(event.target.value)} placeholder="18000000" className="h-11 rounded-[9px] border border-line px-3 text-[11px] font-normal" /></label>
                <label className="grid gap-2 text-[10px] font-semibold">Total biaya modal (Rp)<input type="number" min="0" value={serviceCost} onChange={(event) => setServiceCost(event.target.value)} placeholder="12000000" className="h-11 rounded-[9px] border border-line px-3 text-[11px] font-normal" /></label>
              </div>
              {serviceError && <p role="alert" className="text-[9px] font-semibold text-[#b54b4b]">{serviceError}</p>}
              <p className="text-[8px] leading-relaxed text-muted">Biaya modal dapat mencakup tenaga internal dan rate card sub-vendor.</p>
            </div>
            <div className="mt-5 flex justify-end gap-2"><button type="button" onClick={() => setServiceModal(false)} className="h-9 rounded-lg border border-line px-3 text-[9px] font-semibold">Batal</button><button type="button" onClick={saveService} className="h-9 rounded-lg bg-navy px-3 text-[9px] font-semibold text-white">{editingServiceName ? "Simpan perubahan" : "Simpan paket"}</button></div>
          </section>
        </div>
      )}

      {transactionDetail && (
        <div className="fixed inset-0 z-90 grid place-items-center bg-navy/35 p-5"><section className="w-full max-w-107.5 rounded-[14px] bg-white p-5"><div className="flex items-start justify-between"><div><p className="text-[8px] text-muted">{transactionDetail.id}</p><h2 className="mt-1 text-[15px] font-bold">{formatRupiah(transactionDetail.amount)}</h2></div><button type="button" onClick={() => setTransactionDetail(null)} className="grid size-9 place-items-center rounded-full bg-canvas" aria-label="Tutup detail transaksi"><X size={16} /></button></div><div className="mt-5 grid gap-3 rounded-[9px] border border-line p-4 text-[9px]"><p className="flex justify-between"><span className="text-muted">Pelanggan</span><strong>{transactionDetail.name}</strong></p><p className="flex justify-between"><span className="text-muted">Acara</span><strong>{transactionDetail.event}</strong></p><p className="flex justify-between"><span className="text-muted">Metode</span><strong>{transactionDetail.method}</strong></p><p className="flex justify-between"><span className="text-muted">Status</span><Status value={transactionDetail.status} /></p></div></section></div>
      )}
    </div>
  );
}
