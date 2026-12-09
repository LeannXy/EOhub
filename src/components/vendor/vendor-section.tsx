"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  CircleDollarSign,
  Camera,
  Download,
  MessageCircle,
  MapPin,
  Package,
  RefreshCw,
  Search,
  Star,
  ThumbsUp,
  Users,
  X,
} from "lucide-react";
import { Suspense, useEffect, useState, type CSSProperties } from "react";
import { logoutAndRedirect } from "@/components/auth/logout";
import { BUSINESS_CATEGORIES } from "@/components/auth/register/constants";
import VendorPackageManager from "@/components/vendor/vendor-package-manager";
import PackageOrderChat from "@/components/shared/package-order-chat";
import { getInitials, type AuthUserWithProfile } from "@/types/auth";
import { VENDOR_SERVICE_OPTIONS } from "@/types/vendor-services";

type Section =
  | "ringkasan"
  | "pesanan"
  | "layanan"
  | "kalender"
  | "pelanggan"
  | "keuangan"
  | "ulasan"
  | "profil";

type OrderAction = "accept" | "reject";
type ReviewFilter = "recent" | "highest" | "photos";
type ReviewCategory = "professionalism" | "quality" | "timeliness" | "communication";

type VendorReview = {
  id: string;
  name: string;
  date: string;
  service: string;
  content: string;
  rating: number;
  helpfulCount: number;
  hasPhoto: boolean;
  categoryRatings: Record<ReviewCategory, number>;
};

const reviewCategories: { key: ReviewCategory; label: string; average: number }[] = [
  { key: "professionalism", label: "Profesionalisme", average: 4.9 },
  { key: "quality", label: "Kualitas kerja", average: 4.8 },
  { key: "timeliness", label: "Ketepatan waktu", average: 4.7 },
  { key: "communication", label: "Komunikasi", average: 4.8 },
];

const ratingBreakdown = [
  { stars: 5, count: 112 },
  { stars: 4, count: 8 },
  { stars: 3, count: 5 },
  { stars: 2, count: 1 },
  { stars: 1, count: 1 },
];

const reviewFilterTabs: { id: ReviewFilter; label: string }[] = [
  { id: "recent", label: "Ulasan terbaru" },
  { id: "highest", label: "Rating tertinggi" },
  { id: "photos", label: "Dengan foto" },
];

const vendorReviews: VendorReview[] = [
  {
    id: "rina-bima",
    name: "Rina & Bima",
    date: "12 Des 2025",
    service: "Dekorasi pernikahan",
    content:
      "Dekorasinya sesuai tema dan ditata dengan sangat rapi. Tim datang tepat waktu, komunikatif, dan membantu acara kami berjalan lancar.",
    rating: 5,
    helpfulCount: 8,
    hasPhoto: true,
    categoryRatings: {
      professionalism: 5,
      quality: 5,
      timeliness: 5,
      communication: 5,
    },
  },
  {
    id: "dimas-prasetyo",
    name: "Dimas Prasetyo",
    date: "8 Des 2025",
    service: "Backdrop & photo booth",
    content:
      "Hasilnya sesuai brief dan proses pemasangannya cepat. Tim juga responsif saat ada perubahan kecil menjelang acara.",
    rating: 5,
    helpfulCount: 5,
    hasPhoto: false,
    categoryRatings: {
      professionalism: 5,
      quality: 5,
      timeliness: 4,
      communication: 5,
    },
  },
  {
    id: "nadia-putri",
    name: "Nadia Putri",
    date: "2 Des 2025",
    service: "Koordinasi acara",
    content:
      "Koordinator membantu menjaga rundown tetap sesuai jadwal. Komunikasi selama persiapan juga jelas dan mudah dihubungi.",
    rating: 4,
    helpfulCount: 3,
    hasPhoto: true,
    categoryRatings: {
      professionalism: 5,
      quality: 4,
      timeliness: 4,
      communication: 4,
    },
  },
];

type VendorPackageOrder = {
  id: string;
  customerName: string;
  customerEmail: string;
  packageName: string;
  packagePrice: number;
  eventName: string;
  eventType: string;
  eventDate: string;
  location: string;
  guestCount: number;
  note: string;
  status: "PENDING" | "ACCEPTED" | "REJECTED";
  createdAt: string;
};

type VendorOrderStats = {
  totalOrderCount: number;
  pendingCount: number;
  acceptedCount: number;
  upcomingCount: number;
  acceptedValue: number;
  activePackageCount: number;
};

const EMPTY_ORDER_STATS: VendorOrderStats = {
  totalOrderCount: 0,
  pendingCount: 0,
  acceptedCount: 0,
  upcomingCount: 0,
  acceptedValue: 0,
  activePackageCount: 0,
};

const orderActionDetails: Record<
  OrderAction,
  { title: string; label: string; status: string; success: string }
> = {
  accept: {
    title: "Konfirmasi pesanan?",
    label: "Konfirmasi pesanan",
    status: "ACCEPTED",
    success: "Pesanan diterima. Client dapat melihat pembaruan statusnya.",
  },
  reject: {
    title: "Tolak pesanan?",
    label: "Tolak pesanan",
    status: "REJECTED",
    success: "Pesanan ditolak. Client dapat melihat pembaruan statusnya.",
  },
};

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

function getDateKey(year: number, month: number, day: number) {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

const vendorCalendarTokens = {
  "--pd-canvas": "#F4F3EF",
  "--pd-surface": "#FFFFFF",
  "--pd-line": "#E7E5E0",
  "--pd-ink": "#111111",
  "--pd-text": "#111111",
  "--pd-text-2": "#52525B",
  "--pd-text-3": "#6B6B75",
  "--pd-st-confirmed-bg": "#E7EEFB",
  "--pd-st-confirmed-text": "#244A8F",
  "--pd-st-pending-bg": "#FFF4DD",
  "--pd-st-pending-text": "#8A5A00",
  "--pd-st-paid-bg": "#E7F5EC",
  "--pd-st-paid-text": "#1F6B3A",
  "--pd-st-rejected-bg": "#FCE9E7",
  "--pd-st-rejected-text": "#9B2C22",
  "--pd-st-neutral-bg": "#EEEDE8",
  "--pd-st-neutral-text": "#55555C",
} as CSSProperties;

const statusClass: Record<string, string> = {
  Menunggu: "bg-[#fff4df] text-[#9a6500]",
  Diterima: "bg-[#edf7ef] text-[#397247]",
  Ditolak: "bg-[#fff0f0] text-[#b54b4b]",
  "Baru Masuk": "bg-[#edf3ff] text-electric",
  "Menunggu Konfirmasi": "bg-[#fff4df] text-[#9a6500]",
  Dikonfirmasi: "bg-[#edf7ef] text-[#397247]",
  "Sedang Diproses": "bg-[#edf3ff] text-electric",
  "Dalam Persiapan": "bg-[#edf3ff] text-electric",
  Selesai: "bg-[#edf7ef] text-[#397247]",
  Terkonfirmasi: "bg-[#edf7ef] text-[#397247]",
  Tentatif: "bg-[#fff4df] text-[#9a6500]",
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

function formatEventDate(value: string) {
  return new Date(`${value}T12:00:00`).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function orderStatusLabel(status: VendorPackageOrder["status"]) {
  return status === "PENDING" ? "Menunggu" : status === "ACCEPTED" ? "Diterima" : "Ditolak";
}

function VendorOrderInbox({ orders }: { orders: VendorPackageOrder[] }) {
  const searchParams = useSearchParams();
  const requestedId = searchParams.get("orderId");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selectedOrderId = orders.some((order) => order.id === selectedId)
    ? selectedId
    : orders.some((order) => order.id === requestedId)
      ? requestedId
      : orders[0]?.id ?? null;

  return (
    <section className="grid overflow-hidden rounded-xl border border-line bg-white min-[621px]:grid-cols-[220px_1fr]">
      <aside className="border-b border-line p-3 min-[621px]:border-b-0 min-[621px]:border-r">
        <p className="px-3 py-2 text-[8px] font-bold uppercase tracking-[.12em] text-muted">Percakapan pesanan</p>
        {orders.map((order) => (
          <button key={order.id} type="button" onClick={() => setSelectedId(order.id)} className={`w-full rounded-[9px] px-3 py-3 text-left ${selectedOrderId === order.id ? "bg-[#edf3ff]" : "hover:bg-canvas"}`}>
            <div className="flex items-center justify-between gap-2"><strong className="truncate text-[10px]">{order.customerName}</strong><Status value={orderStatusLabel(order.status)} /></div>
            <p className="mt-1 truncate text-[9px] text-muted">{order.eventName} · {order.packageName}</p>
          </button>
        ))}
        {orders.length === 0 && <p className="px-3 py-4 text-[9px] text-muted">Belum ada client dari pesanan paket.</p>}
      </aside>
      <div className="p-4 min-[621px]:p-5">
        {selectedOrderId
          ? <PackageOrderChat orderId={selectedOrderId} />
          : <div className="grid min-h-100 place-items-center text-center text-[10px] text-muted">Percakapan client akan tampil saat ada pesanan masuk.</div>}
      </div>
    </section>
  );
}

export default function VendorSection({
  activeSection,
  globalQuery,
  user,
  onUserUpdated,
}: {
  activeSection: Section;
  globalQuery: string;
  user?: AuthUserWithProfile;
  onUserUpdated?: (next: AuthUserWithProfile) => void;
}) {
  const [query, setQuery] = useState("");
  const [orderTab, setOrderTab] = useState("Semua");
  const [orderDetail, setOrderDetail] = useState<VendorPackageOrder | null>(null);
  const [confirmAction, setConfirmAction] = useState<OrderAction | null>(null);
  const [toast, setToast] = useState("");
  const [packageOrders, setPackageOrders] = useState<VendorPackageOrder[]>([]);
  const [orderStats, setOrderStats] = useState(EMPTY_ORDER_STATS);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [orderLoadError, setOrderLoadError] = useState("");
  const [orderResponseSaving, setOrderResponseSaving] = useState(false);
  const [calendarDate, setCalendarDate] = useState(() => {
    const today = new Date();
    return new Date(today.getFullYear(), today.getMonth(), 1);
  });
  const [selectedDay, setSelectedDay] = useState(() => new Date().getDate());
  const [blockedDates, setBlockedDates] = useState<string[]>(["2026-12-24", "2026-12-25"]);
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
  const [reviewFilter, setReviewFilter] = useState<ReviewFilter>("recent");
  const [reviewReplyDrafts, setReviewReplyDrafts] = useState<Record<string, string>>({});
  const [reviewReplies, setReviewReplies] = useState<Record<string, string>>({});
  const [activeReplyId, setActiveReplyId] = useState<string | null>(null);
  const [helpfulReviewIds, setHelpfulReviewIds] = useState<string[]>([]);
  const [profileEditing, setProfileEditing] = useState(false);
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileError, setProfileError] = useState("");
  const [loggingOut, setLoggingOut] = useState(false);
  const [vendorProfile, setVendorProfile] = useState({
    businessName: user?.businessProfile?.businessName ?? "Vendor EOHub",
    businessCategory: user?.businessProfile?.businessCategory ?? "All in One",
    customCategory: user?.businessProfile?.customCategory ?? "",
    includedServices: user?.businessProfile?.includedServices ?? [],
    email: user?.email ?? "",
    businessPhone: user?.businessProfile?.businessPhone ?? "",
    city: user?.businessProfile?.city ?? "",
    postalCode: user?.businessProfile?.postalCode ?? "",
    businessAddress: user?.businessProfile?.businessAddress ?? "",
    website: user?.businessProfile?.website ?? "",
    instagramUrl: user?.businessProfile?.instagramUrl ?? "",
    facebookUrl: user?.businessProfile?.facebookUrl ?? "",
    tiktokUrl: user?.businessProfile?.tiktokUrl ?? "",
    youtubeUrl: user?.businessProfile?.youtubeUrl ?? "",
  });
  const [settings, setSettings] = useState({ orders: true, payments: true, messages: true, marketing: false });

  async function fetchVendorPackageOrders() {
    const response = await fetch("/api/vendor/package-orders", { cache: "no-store" });
    const result: unknown = await response.json();
    if (
      !response.ok ||
      !result ||
      typeof result !== "object" ||
      !("ok" in result) ||
      result.ok !== true
    ) {
      const message =
        result &&
        typeof result === "object" &&
        "error" in result &&
        typeof result.error === "string"
          ? result.error
          : "Gagal memuat pesanan.";
      throw new Error(message);
    }

    if (!("orders" in result) || !Array.isArray(result.orders) || !("stats" in result)) {
      throw new Error("Respons daftar pesanan tidak valid.");
    }

    return {
      orders: result.orders as VendorPackageOrder[],
      stats: result.stats as VendorOrderStats,
    };
  }

  useEffect(() => {
    let active = true;
    let requestInProgress = false;

    async function loadOrders(initial = false) {
      if (requestInProgress) return;
      requestInProgress = true;
      try {
        const { orders, stats } = await fetchVendorPackageOrders();
        if (!active) return;
        setPackageOrders(orders);
        setOrderStats(stats);
        setOrderLoadError("");
      } catch (error) {
        if (active) {
          setOrderLoadError(
            error instanceof Error ? error.message : "Gagal memuat pesanan.",
          );
        }
      } finally {
        requestInProgress = false;
        if (active && initial) setOrdersLoading(false);
      }
    }

    void loadOrders(true);

    const refreshWhenVisible = () => {
      if (document.visibilityState === "visible") void loadOrders();
    };
    const refreshInterval = window.setInterval(refreshWhenVisible, 15_000);
    window.addEventListener("focus", refreshWhenVisible);
    document.addEventListener("visibilitychange", refreshWhenVisible);

    return () => {
      active = false;
      window.clearInterval(refreshInterval);
      window.removeEventListener("focus", refreshWhenVisible);
      document.removeEventListener("visibilitychange", refreshWhenVisible);
    };
  }, []);

  async function refreshPackageOrders() {
    setOrderLoadError("");
    try {
      const { orders, stats } = await fetchVendorPackageOrders();
      setPackageOrders(orders);
      setOrderStats(stats);
    } catch (error) {
      setOrderLoadError(error instanceof Error ? error.message : "Gagal memuat pesanan.");
    } finally {
      setOrdersLoading(false);
    }
  }

  async function respondToOrder() {
    if (!orderDetail || !confirmAction) return;
    setOrderResponseSaving(true);
    try {
      const response = await fetch(`/api/vendor/package-orders/${encodeURIComponent(orderDetail.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: orderActionDetails[confirmAction].status }),
      });
      const result = await response.json();
      if (!response.ok || !result.ok) {
        throw new Error(result.error ?? "Respons pesanan gagal disimpan.");
      }
      setConfirmAction(null);
      setOrderDetail(null);
      showToast(orderActionDetails[confirmAction].success);
      await refreshPackageOrders();
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Respons pesanan gagal disimpan.");
    } finally {
      setOrderResponseSaving(false);
    }
  }

  async function saveVendorProfile() {
    setProfileError("");
    setProfileSaving(true);
    try {
      const res = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: vendorProfile.email,
          businessProfile: {
            businessName: vendorProfile.businessName,
            businessCategory: vendorProfile.businessCategory,
            includedServices: vendorProfile.includedServices,
            customCategory:
              vendorProfile.businessCategory === "Lainnya"
                ? vendorProfile.customCategory
                : null,
            businessPhone: vendorProfile.businessPhone,
            city: vendorProfile.city,
            postalCode: vendorProfile.postalCode,
            businessAddress: vendorProfile.businessAddress,
            website: vendorProfile.website,
            instagramUrl: vendorProfile.instagramUrl,
            facebookUrl: vendorProfile.facebookUrl,
            tiktokUrl: vendorProfile.tiktokUrl,
            youtubeUrl: vendorProfile.youtubeUrl,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setProfileError(data.error ?? "Gagal menyimpan profil vendor.");
        return;
      }
      onUserUpdated?.(data.user);
      setProfileEditing(false);
      showToast("Profil vendor tersimpan ke database.");
    } catch {
      setProfileError("Gagal terhubung ke server.");
    } finally {
      setProfileSaving(false);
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

  const searchText = (query || globalQuery).trim().toLowerCase();
  const matches = (...values: (string | number)[]) =>
    !searchText || values.join(" ").toLowerCase().includes(searchText);
  const visibleReviews = vendorReviews
    .filter(
      (review) =>
        (reviewFilter !== "photos" || review.hasPhoto) &&
        matches(review.name, review.service, review.content),
    )
    .sort((first, second) =>
      reviewFilter === "highest" ? second.rating - first.rating : 0,
    );
  const calendarYear = calendarDate.getFullYear();
  const calendarMonthIndex = calendarDate.getMonth();
  const calendarMonthLabel = new Intl.DateTimeFormat("id-ID", {
    month: "long",
  }).format(calendarDate);
  const calendarYearLabel = new Intl.DateTimeFormat("id-ID", {
    year: "numeric",
  }).format(calendarDate);
  const calendarDayCount = new Date(calendarYear, calendarMonthIndex + 1, 0).getDate();
  const calendarStartOffset =
    (new Date(calendarYear, calendarMonthIndex, 1).getDay() + 6) % 7;
  const calendarCellCount = Math.ceil((calendarStartOffset + calendarDayCount) / 7) * 7;
  const calendarCells = Array.from(
    { length: calendarCellCount },
    (_, index) =>
      new Date(calendarYear, calendarMonthIndex, index - calendarStartOffset + 1),
  );
  const selectedDateKey = getDateKey(calendarYear, calendarMonthIndex, selectedDay);
  const selectedDate = new Date(calendarYear, calendarMonthIndex, selectedDay);
  const selectedDateLabel = new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(selectedDate);
  const today = new Date();
  const todayDateKey = getDateKey(
    today.getFullYear(),
    today.getMonth(),
    today.getDate(),
  );
  const selectedEvents = packageOrders.filter((order) =>
    order.status === "ACCEPTED" && order.eventDate === selectedDateKey,
  );
  const selectedDateBlocked = blockedDates.includes(selectedDateKey);
  const totalSellingPrice = budgetLines.reduce((total, line) => total + line.sellingPrice, 0);
  const totalCost = budgetLines.reduce((total, line) => total + line.cost, 0);
  const projectedMargin = totalSellingPrice - totalCost;
  const newRequestOrders = packageOrders.filter((order) =>
    order.status === "PENDING" &&
    matches(order.customerName, order.eventName, order.packageName, order.location, order.id),
  );
  const upcomingEvents = packageOrders
    .filter((order) => order.status === "ACCEPTED" && order.eventDate >= new Date().toISOString().slice(0, 10))
    .sort((left, right) => left.eventDate.localeCompare(right.eventDate))
    .slice(0, 3);
  const overviewStats = [
    {
      label: "Total pesanan",
      value: String(orderStats.totalOrderCount),
      detail: "Semua status",
      icon: Package,
    },
    {
      label: "Permintaan baru",
      value: String(orderStats.pendingCount),
      detail: "Perlu ditinjau",
      icon: Package,
    },
    {
      label: "Pesanan terkonfirmasi",
      value: String(orderStats.acceptedCount),
      detail: "Diterima vendor",
      icon: CheckCircle2,
    },
    {
      label: "Agenda mendatang",
      value: String(orderStats.upcomingCount),
      detail: "Pesanan diterima",
      icon: CalendarDays,
    },
    {
      label: "Nilai pesanan diterima",
      value: formatRupiah(orderStats.acceptedValue),
      detail: "Bukan pembayaran atau pendapatan",
      icon: CircleDollarSign,
      wide: true,
    },
    {
      label: "Paket aktif",
      value: String(orderStats.activePackageCount),
      detail: "Tersedia di katalog",
      icon: Star,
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

  const pageHeader = (
    <div className={`flex flex-col gap-4 min-[621px]:flex-row min-[621px]:items-end min-[621px]:justify-between ${activeSection === "ringkasan" ? "mb-8" : ""}`}>
      <div>
        {activeSection !== "ringkasan" && (
          <p className="text-[9px] font-bold uppercase tracking-[.16em] text-electric">
            {vendorProfile.businessName}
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
              Selamat datang, {vendorProfile.businessName}. Berikut ringkasan operasional bisnis Anda.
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

          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {overviewStats.map(({ label, value, detail, icon: Icon }) => (
              <article key={label} className="rounded-xl border border-[#e6e8ea] bg-white p-4 shadow-sm transition-shadow hover:shadow-md min-[621px]:p-5">
                <div className="mb-4 flex items-center gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-electric/10 text-electric">
                    <Icon size={19} aria-hidden="true" />
                  </span>
                  <h2 className="text-[11px] font-semibold leading-tight text-[#45464d] min-[621px]:text-[12px]">{label}</h2>
                </div>
                <p className="break-words text-[23px] font-bold leading-tight text-[#191c1e] min-[621px]:text-[26px]">{value}</p>
                <p className="mt-2 text-[10px] text-muted">{detail}</p>
              </article>
            ))}

          </div>

          <div className="mb-5 mt-12 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-[20px] font-bold tracking-[-.02em] text-[#191c1e] min-[621px]:text-[24px]">
              Perlu Tindakan: Permintaan Baru
            </h2>
            <Link href="/vendor/dashboard/pesanan" className="inline-flex items-center gap-1 text-[12px] font-semibold text-electric hover:underline">
              Lihat semua <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>

          <div className="grid gap-4">
            {orderLoadError && <p role="alert" className="rounded-xl border border-[#efc9c9] bg-[#fffafa] p-4 text-[11px] text-[#963f3f]">{orderLoadError}</p>}
            {ordersLoading && <p className="rounded-3xl border border-[#e6e8ea] bg-white px-6 py-10 text-center text-[12px] text-muted">Memuat pesanan masuk…</p>}
            {!ordersLoading && !orderLoadError && newRequestOrders.length > 0 ? newRequestOrders.slice(0, 3).map((order) => (
              <article key={order.id} className="rounded-xl border border-[#e6e8ea] border-l-4 border-l-electric bg-white p-4 shadow-sm min-[621px]:p-5">
                <div className="flex flex-col gap-6 min-[901px]:flex-row min-[901px]:justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-3">
                      <Status value={orderStatusLabel(order.status)} />
                      <span className="text-[11px] text-muted">{order.customerName} · {order.id.slice(-8)}</span>
                    </div>
                    <h3 className="mt-3 text-[18px] font-bold leading-tight text-[#191c1e] min-[621px]:text-[22px]">
                      {order.eventName}
                    </h3>
                    <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                      <div className="flex items-start gap-3">
                        <MapPin size={16} className="mt-0.5 shrink-0 text-[#45464d]" aria-hidden="true" />
                        <div><p className="text-[10px] font-semibold text-[#45464d]">Lokasi</p><p className="mt-1 text-[12px] font-medium text-[#191c1e]">{order.location}</p></div>
                      </div>
                      <div className="flex items-start gap-3">
                        <CalendarDays size={16} className="mt-0.5 shrink-0 text-[#45464d]" aria-hidden="true" />
                        <div><p className="text-[10px] font-semibold text-[#45464d]">Tanggal acara</p><p className="mt-1 text-[12px] font-medium text-[#191c1e]">{formatEventDate(order.eventDate)}</p></div>
                      </div>
                      <div className="flex items-start gap-3">
                        <Users size={16} className="mt-0.5 shrink-0 text-[#45464d]" aria-hidden="true" />
                        <div><p className="text-[10px] font-semibold text-[#45464d]">Paket & tamu</p><p className="mt-1 text-[12px] font-medium text-[#191c1e]">{order.packageName} · {order.guestCount} orang</p></div>
                      </div>
                    </div>
                    <p className="mt-4 text-[13px] font-bold text-[#191c1e]">{formatRupiah(order.packagePrice)} <span className="font-normal text-muted">· belum dibayar</span></p>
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
                      <Link href="/vendor/packages" className="flex min-h-10 items-center justify-center rounded-lg bg-[#e6e8ea] px-2 py-2 text-center text-[10px] font-medium text-[#191c1e] transition-colors hover:bg-line">
                        Kirim penawaran
                      </Link>
                      <Link href="/vendor/dashboard/pelanggan" className="flex min-h-10 items-center justify-center rounded-lg border border-[#c5c6ce] px-2 py-2 text-[10px] font-medium text-[#191c1e] transition-colors hover:bg-[#f2f4f6]">
                        Tanya
                      </Link>
                    </div>
                  </div>
                </div>
              </article>
            )) : !ordersLoading && !orderLoadError ? (
              <div className="rounded-3xl border border-[#e6e8ea] bg-white px-6 py-10 text-center shadow-sm">
                <p className="text-[14px] font-semibold text-[#191c1e]">Tidak ada permintaan baru.</p>
                <p className="mt-1 text-[12px] text-muted">Permintaan yang perlu ditinjau akan muncul di sini.</p>
              </div>
            ) : null}
          </div>

          <section className="mt-8">
            <div className="mb-5 flex items-center justify-between gap-4">
              <h2 className="text-[18px] font-bold text-[#191c1e] min-[621px]:text-[20px]">Agenda mendatang</h2>
              <Link href="/vendor/dashboard/kalender" className="text-[11px] font-semibold text-electric hover:underline">Buka kalender</Link>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {upcomingEvents.map((event) => (
                <article key={event.id} className="rounded-xl border border-[#e6e8ea] bg-white p-4 shadow-sm transition-shadow hover:shadow-md">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-[13px] font-bold text-[#191c1e]">{event.eventName}</h3>
                      <p className="mt-1 text-[11px] text-muted">{event.customerName}</p>
                    </div>
                    <Status value={orderStatusLabel(event.status)} />
                  </div>
                  <p className="mt-4 flex items-center gap-2 text-[11px] text-[#45464d]">
                    <CalendarDays size={14} aria-hidden="true" /> {formatEventDate(event.eventDate)} · {event.location}
                  </p>
                </article>
              ))}
              {!ordersLoading && upcomingEvents.length === 0 && <p className="rounded-3xl border border-dashed border-line bg-white p-6 text-center text-[11px] text-muted md:col-span-3">Belum ada pesanan diterima dengan tanggal acara mendatang.</p>}
            </div>
          </section>
        </section>
      )}

      {activeSection === "pesanan" && (
        <section className="mt-6">
          <div className="flex gap-2 overflow-x-auto border-b border-line">
            {["Semua", "PENDING", "ACCEPTED", "REJECTED"].map((tab) => (
              <button key={tab} type="button" onClick={() => setOrderTab(tab)} className={`shrink-0 border-b-2 px-3 pb-3 text-[9px] font-semibold ${orderTab === tab ? "border-electric text-electric" : "border-transparent text-muted"}`}>{tab === "Semua" ? tab : orderStatusLabel(tab as VendorPackageOrder["status"])}</button>
            ))}
            <button
              type="button"
              onClick={() => void refreshPackageOrders()}
              disabled={ordersLoading}
              className="ml-auto inline-flex shrink-0 items-center gap-1.5 px-3 pb-3 text-[9px] font-semibold text-electric hover:text-navy disabled:cursor-wait disabled:opacity-60"
            >
              <RefreshCw
                size={12}
                className={ordersLoading ? "animate-spin" : ""}
                aria-hidden="true"
              />
              Muat ulang
            </button>
          </div>
          {orderLoadError && <p role="alert" className="mt-4 rounded-xl border border-[#efc9c9] bg-[#fffafa] p-4 text-[11px] text-[#963f3f]">{orderLoadError}</p>}
          {ordersLoading ? <p className="mt-4 rounded-xl border border-line bg-white p-8 text-center text-[11px] text-muted">Memuat pesanan…</p> : (
            <div className="mt-4 overflow-hidden rounded-xl border border-line bg-white">
              <div className="overflow-x-auto"><table className="w-full min-w-190 text-left"><thead><tr className="border-b border-line text-[8px] uppercase text-muted"><th className="px-5 py-3">Client</th><th className="py-3">Acara & paket</th><th className="py-3">Tanggal</th><th className="py-3">Nilai paket</th><th className="py-3">Status</th><th className="py-3">Detail</th></tr></thead><tbody>{packageOrders.filter((order) => (orderTab === "Semua" || order.status === orderTab) && matches(order.customerName, order.customerEmail, order.eventName, order.eventType, order.packageName, order.location, order.id)).map((order) => (
                <tr key={order.id} className="border-b border-[#f0f2f5] last:border-0 text-[9px]"><td className="px-5 py-4"><strong>{order.customerName}</strong><p className="mt-1 text-[8px] text-muted">{order.customerEmail}</p></td><td className="py-4"><strong>{order.eventName}</strong><p className="mt-1 text-[8px] text-muted">{order.packageName} · {order.eventType}</p></td><td className="py-4">{formatEventDate(order.eventDate)}</td><td className="py-4 font-semibold">{formatRupiah(order.packagePrice)}</td><td className="py-4"><Status value={orderStatusLabel(order.status)} /></td><td className="py-4"><button type="button" onClick={() => setOrderDetail(order)} className="mr-2 text-electric">Lihat</button>{order.status === "PENDING" && <button type="button" onClick={() => { setOrderDetail(order); setConfirmAction("accept"); }} className="font-semibold text-navy">Respons</button>}</td></tr>
              ))}</tbody></table></div>
              {!orderLoadError && packageOrders.filter((order) => (orderTab === "Semua" || order.status === orderTab) && matches(order.customerName, order.customerEmail, order.eventName, order.eventType, order.packageName, order.location, order.id)).length === 0 && <p className="px-5 py-10 text-center text-[10px] text-muted">Belum ada pesanan pada status ini.</p>}
            </div>
          )}
        </section>
      )}

      {activeSection === "layanan" && (
        <VendorPackageManager query={query || globalQuery} />
      )}

      {activeSection === "kalender" && (
        <section
          style={vendorCalendarTokens}
          className="mt-6 overflow-hidden rounded-[24px] border border-[var(--pd-line)] bg-[var(--pd-surface)]"
        >
          <div className="grid min-[900px]:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
            <div className="p-4 min-[640px]:p-6">
              <header className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="whitespace-nowrap text-[20px] font-semibold leading-tight text-[var(--pd-ink)] min-[640px]:text-[24px]">
                  <span className="capitalize">{calendarMonthLabel}</span>{" "}
                  <span className="font-medium text-[var(--pd-text-3)]">{calendarYearLabel}</span>
                </h2>
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setCalendarDate(new Date(today.getFullYear(), today.getMonth(), 1));
                      setSelectedDay(today.getDate());
                    }}
                    className="h-9 rounded-full border border-[var(--pd-line)] px-3 text-[11px] font-semibold text-[var(--pd-text-2)] transition-colors hover:bg-[var(--pd-canvas)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pd-ink)]"
                  >
                    Hari ini
                  </button>
                  <button
                    type="button"
                    onClick={() => moveCalendarMonth(-1)}
                    className="grid size-9 place-items-center rounded-full border border-[var(--pd-line)] text-[var(--pd-text-2)] transition-colors hover:bg-[var(--pd-canvas)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pd-ink)]"
                    aria-label="Bulan sebelumnya"
                  >
                    <ArrowLeft size={16} strokeWidth={1.75} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveCalendarMonth(1)}
                    className="grid size-9 place-items-center rounded-full border border-[var(--pd-line)] text-[var(--pd-text-2)] transition-colors hover:bg-[var(--pd-canvas)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pd-ink)]"
                    aria-label="Bulan berikutnya"
                  >
                    <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
                  </button>
                </div>
              </header>
              <div className="mt-6 grid grid-cols-7 gap-1 text-center min-[640px]:gap-1.5">
                {Array.from({ length: 7 }, (_, index) => {
                  const date = new Date(2026, 0, 5 + index);
                  const weekday = new Intl.DateTimeFormat("id-ID", {
                    weekday: "short",
                  }).format(date);
                  return (
                    <span
                      key={weekday}
                      className="rounded-full bg-[var(--pd-canvas)] py-2 text-[14px] font-semibold text-[var(--pd-text-2)]"
                    >
                      {weekday.replace(/\.$/, "")}
                    </span>
                  );
                })}
                {calendarCells.map((date) => {
                  const dateKey = getDateKey(
                    date.getFullYear(),
                    date.getMonth(),
                    date.getDate(),
                  );
                  const events = packageOrders.filter(
                    (order) => order.status === "ACCEPTED" && order.eventDate === dateKey,
                  );
                  const blocked = blockedDates.includes(dateKey);
                  const selected = dateKey === selectedDateKey;
                  const currentMonth = date.getMonth() === calendarMonthIndex;
                  const isToday = dateKey === todayDateKey;
                  const dateLabel = new Intl.DateTimeFormat("id-ID", {
                    dateStyle: "full",
                  }).format(date);
                  const dotColor = selected
                    ? "bg-[var(--pd-surface)]"
                    : events.length
                      ? "bg-[var(--pd-ink)]"
                      : "bg-[var(--pd-st-rejected-text)]";
                  const dateTone = selected
                    ? "border-transparent bg-[var(--pd-ink)] !text-[var(--pd-surface)]"
                    : blocked
                      ? "border-transparent bg-[var(--pd-st-rejected-bg)] text-[var(--pd-st-rejected-text)] hover:bg-[var(--pd-st-rejected-bg)]"
                      : `bg-[var(--pd-canvas)] ${currentMonth ? "" : "!text-[var(--pd-text-3)] opacity-50"} ${isToday ? "border-[var(--pd-ink)]" : "border-transparent"} hover:bg-[var(--pd-line)]`;
                  return (
                    <button
                      key={dateKey}
                      type="button"
                      aria-label={`${dateLabel}, ${events.length} acara${events.length > 1 ? ", bentrok jadwal" : ""}${blocked ? ", tidak tersedia" : ""}`}
                      aria-pressed={selected}
                      onClick={() => {
                        if (!currentMonth) {
                          setCalendarDate(new Date(date.getFullYear(), date.getMonth(), 1));
                        }
                        setSelectedDay(date.getDate());
                      }}
                      className={`relative grid min-h-[36px] place-items-center rounded-[16px] border text-[14px] font-medium text-[var(--pd-text)] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pd-ink)] min-[640px]:min-h-[44px] ${dateTone}`}
                    >
                      {events.length > 0 || blocked ? (
                        <span
                          className={`absolute top-1.5 size-1 rounded-full ${dotColor}`}
                          aria-hidden="true"
                        />
                      ) : null}
                      {date.getDate()}
                    </button>
                  );
                })}
              </div>
              <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 border-t border-[var(--pd-line)] pt-4 text-[12px] text-[var(--pd-text-2)]">
                <span className="flex items-center gap-2">
                  <i className="size-2 rounded-full bg-[var(--pd-ink)]" aria-hidden="true" />
                  Ada acara
                </span>
                <span className="flex items-center gap-2">
                  <i className="size-2 rounded-full bg-[var(--pd-st-rejected-text)]" aria-hidden="true" />
                  Bentrok / tidak tersedia
                </span>
              </div>
            </div>
            <aside className="grid content-start gap-4 border-t border-[var(--pd-line)] p-4 min-[640px]:p-6 min-[900px]:max-h-[560px] min-[900px]:overflow-y-auto min-[900px]:border-l min-[900px]:border-t-0">
              <article className="grid content-start gap-3">
                <div>
                  <p className="text-[12px] font-medium uppercase tracking-[.12em] text-[var(--pd-text-3)]">
                    Jadwal tanggal
                  </p>
                  <h2 className="mt-1 text-[18px] font-semibold text-[var(--pd-ink)]">
                    {selectedDateLabel}
                  </h2>
                  {selectedDateKey === todayDateKey && (
                    <span className="mt-2 inline-flex rounded-full bg-[var(--pd-canvas)] px-3 py-1 text-[11px] font-medium text-[var(--pd-text-2)]">
                      Hari ini
                    </span>
                  )}
                </div>
                {selectedEvents.length > 1 && (
                  <p
                    role="status"
                    className="rounded-xl bg-[var(--pd-st-rejected-bg)] px-3 py-2 text-[12px] font-medium text-[var(--pd-st-rejected-text)]"
                  >
                    Bentrok: ada {selectedEvents.length} acara pada tanggal ini.
                  </p>
                )}
                {selectedEvents.length ? (
                  <div className="grid gap-3">
                    {selectedEvents.map((event) => {
                      const eventDate = new Date(`${event.eventDate}T12:00:00`);
                      const eventDay = new Intl.DateTimeFormat("id-ID", {
                        day: "numeric",
                      }).format(eventDate);
                      const eventWeekday = new Intl.DateTimeFormat("id-ID", {
                        weekday: "short",
                      }).format(eventDate).replace(/\.$/, "");
                      const statusTone = event.status === "ACCEPTED"
                        ? "bg-[var(--pd-st-confirmed-bg)] text-[var(--pd-st-confirmed-text)]"
                        : event.status === "PENDING"
                          ? "bg-[var(--pd-st-pending-bg)] text-[var(--pd-st-pending-text)]"
                          : event.status === "REJECTED"
                            ? "bg-[var(--pd-st-rejected-bg)] text-[var(--pd-st-rejected-text)]"
                            : "bg-[var(--pd-st-neutral-bg)] text-[var(--pd-st-neutral-text)]";
                      return (
                        <article
                          key={event.id}
                          className={`grid grid-cols-[42px_minmax(0,1fr)] gap-3 rounded-[20px] border p-4 ${
                            event.eventDate === selectedDateKey
                              ? "border-[var(--pd-ink)]"
                              : "border-[var(--pd-line)]"
                          }`}
                        >
                          <div className="border-r border-[var(--pd-line)] pr-2 text-center">
                            <p className="text-[20px] font-semibold leading-tight text-[var(--pd-ink)]">
                              {eventDay}
                            </p>
                            <p className="mt-1 text-[12px] font-medium uppercase text-[var(--pd-text-3)]">
                              {eventWeekday}
                            </p>
                          </div>
                          <div className="min-w-0">
                            <h3 className="text-[16px] font-semibold leading-snug text-[var(--pd-ink)]">
                              {event.eventName}
                            </h3>
                            <div className="mt-2 flex flex-wrap gap-2">
                              <span className={`inline-flex h-6 items-center rounded-full px-3 text-[12px] font-medium ${statusTone}`}>
                                {orderStatusLabel(event.status)}
                              </span>
                              <span className="inline-flex min-h-6 items-center gap-1.5 rounded-full bg-[var(--pd-canvas)] px-3 py-1 text-[12px] text-[var(--pd-text-2)]">
                                <CalendarDays size={14} strokeWidth={1.75} aria-hidden="true" />
                                {formatEventDate(event.eventDate)}
                              </span>
                              <span className="inline-flex min-h-6 items-center gap-1.5 rounded-full bg-[var(--pd-canvas)] px-3 py-1 text-[12px] text-[var(--pd-text-2)]">
                                <MapPin size={14} strokeWidth={1.75} aria-hidden="true" />
                                {event.location}
                              </span>
                            </div>
                            <p className="mt-2 text-[12px] text-[var(--pd-text-2)]">
                              {event.customerName} · {event.packageName}
                            </p>
                            <p className="mt-1 text-[12px] text-[var(--pd-text-2)]">
                              {event.guestCount} tamu
                            </p>
                            <div className="mt-3 border-t border-[var(--pd-line)] pt-3">
                              <p className="text-[12px] font-semibold uppercase tracking-[.1em] text-[var(--pd-text-3)]">
                                Kegiatan & layanan
                              </p>
                              <ul className="mt-2 grid gap-1.5 text-[12px] text-[var(--pd-text)]">
                                <li>• Persiapan layanan {event.packageName}</li>
                                <li>• Pelaksanaan {event.eventType}: {event.eventName}</li>
                                <li>• Koordinasi vendor di lokasi acara</li>
                              </ul>
                            </div>
                            <Link
                              href={`/vendor/dashboard/pelanggan?orderId=${encodeURIComponent(event.id)}`}
                              className="mt-3 inline-flex rounded-sm text-[12px] font-semibold text-[var(--pd-ink)] underline underline-offset-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pd-ink)]"
                            >
                              Buka percakapan client
                            </Link>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-[12px] text-[var(--pd-text-2)]">
                    {selectedDateBlocked ? "Tanggal ini ditandai tidak tersedia." : "Belum ada pesanan yang diterima pada tanggal ini."}
                  </p>
                )}
              </article>
              <button
                type="button"
                onClick={toggleSelectedAvailability}
                className={`min-h-10 rounded-full border px-4 text-[12px] font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pd-ink)] ${
                  selectedDateBlocked
                    ? "border-[var(--pd-st-paid-text)] bg-[var(--pd-st-paid-bg)] text-[var(--pd-st-paid-text)]"
                    : "border-[var(--pd-line)] bg-[var(--pd-surface)] text-[var(--pd-ink)] hover:bg-[var(--pd-canvas)]"
                }`}
              >
                {selectedDateBlocked ? "Aktifkan ketersediaan" : "Tandai tidak tersedia"}
              </button>
            </aside>
          </div>
        </section>
      )}

      {activeSection === "pelanggan" && (
        <div className="mt-6">
          {user?.businessProfile?.verificationStatus !== "VERIFIED" ? (
            <div role="alert" className="rounded-xl border border-[#f0d59a] bg-[#fff8e8] p-5 text-[10px] leading-relaxed text-[#805a0b]">
              Percakapan dan pesan pelanggan dinonaktifkan selama akun vendor masih menunggu verifikasi.
            </div>
          ) : ordersLoading
            ? <p className="rounded-xl border border-line bg-white p-5 text-[10px] text-muted">Memuat daftar client…</p>
            : <Suspense fallback={<p className="rounded-xl border border-line bg-white p-5 text-[10px] text-muted">Memuat percakapan…</p>}><VendorOrderInbox orders={packageOrders.filter((order) => matches(order.customerName, order.eventName, order.packageName))} /></Suspense>}
        </div>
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
        <section className="mt-6 space-y-4">
          <div className="grid grid-cols-2 gap-3 min-[901px]:grid-cols-4">
            {[
              {
                label: "Rating rata-rata",
                value: "4.8",
                detail: "Berdasarkan 127 ulasan",
                stars: true,
              },
              {
                label: "Total ulasan",
                value: "127",
                detail: "+17% dari bulan lalu",
              },
              {
                label: "Ulasan positif",
                value: "95%",
                detail: "Rating 4–5 bintang",
              },
              {
                label: "Bulan ini",
                value: "4.9",
                detail: "+0.1 dari bulan lalu",
                stars: true,
              },
            ].map((stat) => (
              <article
                key={stat.label}
                className="rounded-xl border border-line bg-white p-3 min-[621px]:p-4"
              >
                <h2 className="text-[9px] font-medium text-muted min-[621px]:text-[10px]">
                  {stat.label}
                </h2>
                <p className="mt-1 text-[21px] font-bold leading-tight text-navy min-[621px]:text-[24px]">
                  {stat.value}
                </p>
                {stat.stars && (
                  <div
                    className="mt-1 flex text-gold"
                    aria-label={`${stat.value} dari 5 bintang`}
                  >
                    {Array.from({ length: 5 }, (_, index) => (
                      <Star
                        key={index}
                        size={11}
                        fill="currentColor"
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                )}
                <p className="mt-2 text-[8px] text-muted min-[621px]:text-[9px]">
                  {stat.detail}
                </p>
              </article>
            ))}
          </div>

          <div className="grid gap-4 min-[901px]:grid-cols-[250px_minmax(0,1fr)]">
            <aside className="grid h-fit gap-4">
              <section className="rounded-xl border border-line bg-white p-4">
                <h2 className="text-[11px] font-bold text-navy">Distribusi rating</h2>
                <div className="mt-4 space-y-2.5">
                  {ratingBreakdown.map((item) => (
                    <div
                      key={item.stars}
                      className="grid grid-cols-[27px_minmax(0,1fr)_24px] items-center gap-2"
                    >
                      <span className="flex items-center gap-1 text-[9px] font-medium">
                        {item.stars}
                        <Star
                          size={9}
                          className="fill-current text-gold"
                          aria-hidden="true"
                        />
                      </span>
                      <div
                        className="h-1.5 overflow-hidden rounded-full bg-[#f0f1f3]"
                        role="progressbar"
                        aria-label={`${item.stars} bintang`}
                        aria-valuemin={0}
                        aria-valuemax={ratingBreakdown[0].count}
                        aria-valuenow={item.count}
                      >
                        <div
                          className="h-full rounded-full bg-electric"
                          style={{
                            width: `${(item.count / ratingBreakdown[0].count) * 100}%`,
                          }}
                        />
                      </div>
                      <span className="text-right text-[9px] text-muted">
                        {item.count}
                      </span>
                    </div>
                  ))}
                </div>
              </section>

              <section className="rounded-xl border border-line bg-white p-4">
                <h2 className="text-[11px] font-bold text-navy">Rating per kategori</h2>
                <div className="mt-4 space-y-3">
                  {reviewCategories.map((category) => (
                    <div
                      key={category.key}
                      className="grid grid-cols-[minmax(0,1fr)_25px_auto] items-center gap-1.5"
                    >
                      <span className="truncate text-[9px] text-muted">
                        {category.label}
                      </span>
                      <span className="text-right text-[9px] font-semibold text-navy">
                        {category.average.toFixed(1)}
                      </span>
                      <span
                        className="flex text-gold"
                        aria-label={`${category.average} dari 5 bintang`}
                      >
                        {Array.from({ length: 5 }, (_, index) => (
                          <Star
                            key={index}
                            size={8}
                            fill="currentColor"
                            aria-hidden="true"
                          />
                        ))}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            </aside>

            <div className="min-w-0">
              <div
                className="flex flex-wrap gap-2 border-b border-line pb-3"
                role="tablist"
                aria-label="Filter ulasan"
              >
                {reviewFilterTabs.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={reviewFilter === tab.id}
                    onClick={() => setReviewFilter(tab.id)}
                    className={`rounded-full px-3 py-2 text-[9px] font-semibold transition-colors ${
                      reviewFilter === tab.id
                        ? "bg-[#f0f1f3] text-navy"
                        : "text-muted hover:bg-canvas hover:text-navy"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="mt-3 grid gap-3">
                {visibleReviews.length === 0 ? (
                  <div className="rounded-xl border border-line bg-white px-4 py-10 text-center text-[10px] text-muted">
                    Tidak ada ulasan yang cocok dengan filter ini.
                  </div>
                ) : (
                  visibleReviews.map((review) => {
                    const isHelpful = helpfulReviewIds.includes(review.id);
                    const draft = reviewReplyDrafts[review.id] ?? "";

                    return (
                      <article
                        key={review.id}
                        className="rounded-xl border border-line bg-white p-4 min-[621px]:p-5"
                      >
                        <header className="flex items-start justify-between gap-3">
                          <div className="flex min-w-0 items-center gap-2.5">
                            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#f2eee7] text-[10px] font-bold text-navy">
                              {getInitials(review.name)}
                            </span>
                            <div className="min-w-0">
                              <h3 className="truncate text-[10px] font-bold text-navy min-[621px]:text-[11px]">
                                {review.name}
                              </h3>
                              <p className="mt-1 text-[8px] text-muted">
                                {review.date} · {review.service}
                              </p>
                            </div>
                          </div>
                          <div className="shrink-0 text-right">
                            <div
                              className="flex justify-end text-gold"
                              aria-label={`${review.rating} dari 5 bintang`}
                            >
                              {Array.from({ length: 5 }, (_, index) => (
                                <Star
                                  key={index}
                                  size={11}
                                  className={
                                    index < review.rating
                                      ? "fill-current"
                                      : "text-[#dedee3]"
                                  }
                                  aria-hidden="true"
                                />
                              ))}
                            </div>
                            {review.hasPhoto && (
                              <span className="mt-1 inline-flex items-center gap-1 text-[8px] text-muted">
                                <Camera size={10} aria-hidden="true" />
                                Foto
                              </span>
                            )}
                          </div>
                        </header>

                        <p className="mt-3 text-[9px] leading-relaxed text-[#45464d] min-[621px]:text-[10px]">
                          {review.content}
                        </p>

                        <div className="mt-4 grid grid-cols-1 gap-x-6 gap-y-2 sm:grid-cols-2">
                          {reviewCategories.map((category) => (
                            <div
                              key={category.key}
                              className="flex items-center justify-between gap-2"
                            >
                              <span className="text-[8px] font-medium text-muted min-[621px]:text-[9px]">
                                {category.label}
                              </span>
                              <span
                                className="flex shrink-0 text-gold"
                                aria-label={`${review.categoryRatings[category.key]} dari 5 bintang`}
                              >
                                {Array.from({ length: 5 }, (_, index) => (
                                  <Star
                                    key={index}
                                    size={9}
                                    className={
                                      index < review.categoryRatings[category.key]
                                        ? "fill-current"
                                        : "text-[#dedee3]"
                                    }
                                    aria-hidden="true"
                                  />
                                ))}
                              </span>
                            </div>
                          ))}
                        </div>

                        <footer className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#f0f1f3] pt-3">
                          <button
                            type="button"
                            aria-pressed={isHelpful}
                            onClick={() =>
                              setHelpfulReviewIds((current) =>
                                isHelpful
                                  ? current.filter((id) => id !== review.id)
                                  : [...current, review.id],
                              )
                            }
                            className={`inline-flex items-center gap-1.5 text-[8px] ${
                              isHelpful
                                ? "font-semibold text-electric"
                                : "text-muted hover:text-navy"
                            }`}
                          >
                            <ThumbsUp size={11} aria-hidden="true" />
                            {review.helpfulCount + (isHelpful ? 1 : 0)} orang merasa terbantu
                          </button>
                          <button
                            type="button"
                            aria-expanded={activeReplyId === review.id}
                            onClick={() =>
                              setActiveReplyId((current) =>
                                current === review.id ? null : review.id,
                              )
                            }
                            className="inline-flex items-center gap-1.5 text-[8px] font-semibold text-navy hover:text-electric"
                          >
                            <MessageCircle size={11} aria-hidden="true" />
                            {reviewReplies[review.id] ? "Ubah balasan" : "Balas"}
                          </button>
                        </footer>

                        {reviewReplies[review.id] && (
                          <div className="mt-3 rounded-lg bg-canvas p-3">
                            <p className="text-[8px] font-bold text-navy">Balasan Anda</p>
                            <p className="mt-1 text-[9px] leading-relaxed text-muted">
                              {reviewReplies[review.id]}
                            </p>
                          </div>
                        )}

                        {activeReplyId === review.id && (
                          <form
                            className="mt-3 space-y-2"
                            onSubmit={(event) => {
                              event.preventDefault();
                              const reply = draft.trim();
                              if (!reply) return;
                              setReviewReplies((current) => ({
                                ...current,
                                [review.id]: reply,
                              }));
                              setReviewReplyDrafts((current) => ({
                                ...current,
                                [review.id]: "",
                              }));
                              setActiveReplyId(null);
                              showToast("Balasan ulasan disimpan pada simulasi.");
                            }}
                          >
                            <textarea
                              value={draft}
                              onChange={(event) =>
                                setReviewReplyDrafts((current) => ({
                                  ...current,
                                  [review.id]: event.target.value,
                                }))
                              }
                              aria-label={`Balas ulasan ${review.name}`}
                              placeholder="Tulis balasan..."
                              rows={2}
                              className="w-full resize-y rounded-lg border border-line px-3 py-2 text-[9px] outline-none focus:border-electric"
                            />
                            <div className="flex justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => setActiveReplyId(null)}
                                className="h-8 rounded-lg border border-line px-3 text-[8px] font-semibold text-muted"
                              >
                                Batal
                              </button>
                              <button
                                type="submit"
                                disabled={!draft.trim()}
                                className="h-8 rounded-lg bg-navy px-3 text-[8px] font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                Kirim balasan
                              </button>
                            </div>
                          </form>
                        )}
                      </article>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {activeSection === "profil" && (
        <section className="mt-6 grid gap-5 min-[901px]:grid-cols-[220px_1fr]">
          <aside className="h-fit rounded-xl border border-line bg-white p-5">
            <span className="grid size-16 place-items-center rounded-[14px] bg-navy text-[16px] font-bold text-white">
              {getInitials(vendorProfile.businessName || user?.username || "", "VN")}
            </span>
            <h2 className="mt-4 text-[14px] font-bold">{vendorProfile.businessName}</h2>
            <p className="mt-1 text-[9px] text-muted">
              {vendorProfile.businessCategory === "Lainnya" && vendorProfile.customCategory
                ? `Lainnya (${vendorProfile.customCategory})`
                : vendorProfile.businessCategory}
            </p>
            {vendorProfile.includedServices.length > 0 && (
              <div className="mt-3 border-t border-line pt-3">
                <p className="text-[8px] font-semibold uppercase tracking-[.08em] text-muted">Cakupan usaha</p>
                <p className="mt-1 text-[9px] leading-relaxed text-navy">{vendorProfile.includedServices.join(", ")}</p>
              </div>
            )}
            <Status
              value={
                user?.businessProfile?.verificationStatus === "VERIFIED"
                  ? "Terverifikasi"
                  : user?.businessProfile?.verificationStatus === "REJECTED"
                    ? "Ditolak"
                    : "Pending"
              }
            />
            {user?.businessProfile?.priceRange && (
              <p className="mt-3 border-t border-line pt-3 text-[9px] text-muted">
                Rentang harga: <strong className="text-navy">{user.businessProfile.priceRange}</strong>
              </p>
            )}
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="mt-4 h-9 w-full rounded-lg border border-[#efc9c9] bg-[#fffafa] text-[10px] font-semibold text-[#963f3f] disabled:opacity-50"
            >
              {loggingOut ? "Keluar..." : "Keluar akun"}
            </button>
          </aside>
          <div className="rounded-xl border border-line bg-white">
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <div>
                <h2 className="text-[13px] font-bold">Profil bisnis</h2>
                <p className="mt-1 text-[9px] text-muted">Informasi yang ditampilkan pada profil vendor.</p>
              </div>
              <div className="flex items-center gap-2">
                {profileEditing && (
                  <button
                    type="button"
                    disabled={profileSaving}
                    onClick={saveVendorProfile}
                    className="h-9 rounded-lg bg-navy px-3 text-[9px] font-semibold text-white disabled:opacity-50"
                  >
                    {profileSaving ? "Menyimpan..." : "Simpan"}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setProfileEditing((current) => !current);
                    setProfileError("");
                  }}
                  className="h-9 rounded-lg border border-line px-3 text-[9px] font-semibold"
                >
                  {profileEditing ? "Batal" : "Edit profil"}
                </button>
              </div>
            </div>
            {profileError && (
              <p role="alert" className="border-b border-line px-5 py-3 text-[10px] font-semibold text-red-600">
                {profileError}
              </p>
            )}
            <div className="grid gap-4 p-5 min-[621px]:grid-cols-2">
              <label className="grid gap-2 text-[10px] font-semibold">
                Nama bisnis
                <input
                  value={vendorProfile.businessName}
                  onChange={(e) => setVendorProfile((p) => ({ ...p, businessName: e.target.value }))}
                  disabled={!profileEditing}
                  className="h-11 rounded-[9px] border border-line px-3 text-[11px] disabled:bg-canvas"
                />
              </label>
              <label className="grid gap-2 text-[10px] font-semibold">
                Kategori utama
                <select
                  value={vendorProfile.businessCategory}
                  onChange={(e) =>
                    setVendorProfile((p) => ({
                      ...p,
                      businessCategory: e.target.value,
                      customCategory: e.target.value === "Lainnya" ? p.customCategory : "",
                    }))
                  }
                  disabled={!profileEditing}
                  className="h-11 rounded-[9px] border border-line px-3 text-[11px] disabled:bg-canvas"
                >
                  {BUSINESS_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </label>
              <fieldset disabled={!profileEditing} className="grid gap-2 rounded-[9px] border border-line p-3 text-[10px] min-[621px]:col-span-2">
                <legend className="px-1 font-semibold">Cakupan usaha</legend>
                <p className="text-[9px] font-normal text-muted">Pilih semua layanan yang tersedia dalam usaha Anda.</p>
                <div className="grid gap-2 sm:grid-cols-2">
                  {VENDOR_SERVICE_OPTIONS.map((service) => (
                    <label key={service} className="flex items-center gap-2 font-normal">
                      <input
                        type="checkbox"
                        checked={vendorProfile.includedServices.includes(service)}
                        onChange={(event) =>
                          setVendorProfile((profile) => ({
                            ...profile,
                            includedServices: event.target.checked
                              ? [...profile.includedServices, service]
                              : profile.includedServices.filter((item) => item !== service),
                          }))
                        }
                        className="size-3.5 accent-electric"
                      />
                      {service}
                    </label>
                  ))}
                </div>
              </fieldset>
              {vendorProfile.businessCategory === "Lainnya" && (
                <label className="grid gap-2 text-[10px] font-semibold min-[621px]:col-span-2">
                  Nama kategori lainnya
                  <input
                    value={vendorProfile.customCategory}
                    onChange={(e) => setVendorProfile((p) => ({ ...p, customCategory: e.target.value }))}
                    disabled={!profileEditing}
                    className="h-11 rounded-[9px] border border-line px-3 text-[11px] disabled:bg-canvas"
                  />
                </label>
              )}
              <label className="grid gap-2 text-[10px] font-semibold">
                Email bisnis
                <input
                  type="email"
                  value={vendorProfile.email}
                  onChange={(e) => setVendorProfile((p) => ({ ...p, email: e.target.value }))}
                  disabled={!profileEditing}
                  className="h-11 rounded-[9px] border border-line px-3 text-[11px] disabled:bg-canvas"
                />
              </label>
              <label className="grid gap-2 text-[10px] font-semibold">
                Nomor telepon perusahaan (opsional)
                <input
                  type="tel"
                  value={vendorProfile.businessPhone}
                  onChange={(e) => setVendorProfile((p) => ({ ...p, businessPhone: e.target.value }))}
                  disabled={!profileEditing}
                  placeholder="Nomor yang dapat dihubungi pembeli"
                  className="h-11 rounded-[9px] border border-line px-3 text-[11px] disabled:bg-canvas"
                />
              </label>
              <label className="grid gap-2 text-[10px] font-semibold">
                Daerah / Kota
                <input
                  value={vendorProfile.city}
                  onChange={(e) => setVendorProfile((p) => ({ ...p, city: e.target.value }))}
                  disabled={!profileEditing}
                  className="h-11 rounded-[9px] border border-line px-3 text-[11px] disabled:bg-canvas"
                />
              </label>
              <label className="grid gap-2 text-[10px] font-semibold">
                Kode pos (opsional)
                <input
                  value={vendorProfile.postalCode}
                  onChange={(e) => setVendorProfile((p) => ({ ...p, postalCode: e.target.value.replace(/\D/g, "") }))}
                  disabled={!profileEditing}
                  className="h-11 rounded-[9px] border border-line px-3 text-[11px] disabled:bg-canvas"
                />
              </label>
              <label className="grid gap-2 text-[10px] font-semibold">
                Alamat kantor (opsional)
                <input
                  value={vendorProfile.businessAddress}
                  onChange={(e) => setVendorProfile((p) => ({ ...p, businessAddress: e.target.value }))}
                  disabled={!profileEditing}
                  className="h-11 rounded-[9px] border border-line px-3 text-[11px] disabled:bg-canvas"
                />
              </label>
              <label className="grid gap-2 text-[10px] font-semibold">
                Situs (opsional)
                <input
                  type="url"
                  value={vendorProfile.website}
                  onChange={(e) => setVendorProfile((p) => ({ ...p, website: e.target.value }))}
                  disabled={!profileEditing}
                  placeholder="https://..."
                  className="h-11 rounded-[9px] border border-line px-3 text-[11px] disabled:bg-canvas"
                />
              </label>
              <div className="grid gap-3 min-[621px]:col-span-2">
                <div>
                  <h3 className="text-[10px] font-semibold">Media sosial</h3>
                  <p className="mt-1 text-[9px] font-normal text-muted">
                    Isi tautan yang ingin ditampilkan di profil publik. Semuanya opsional.
                  </p>
                </div>
                <div className="grid gap-4 min-[621px]:grid-cols-2">
                  {([
                    ["instagramUrl", "Instagram", "https://instagram.com/username"],
                    ["facebookUrl", "Facebook", "https://facebook.com/halaman"],
                    ["tiktokUrl", "TikTok", "https://tiktok.com/@username"],
                    ["youtubeUrl", "YouTube", "https://youtube.com/@channel"],
                  ] as const).map(([field, label, placeholder]) => (
                    <label className="grid gap-2 text-[10px] font-semibold" key={field}>
                      {label}
                      <input
                        type="url"
                        value={vendorProfile[field]}
                        onChange={(event) =>
                          setVendorProfile((profile) => ({
                            ...profile,
                            [field]: event.target.value,
                          }))
                        }
                        disabled={!profileEditing}
                        placeholder={placeholder}
                        className="h-11 rounded-[9px] border border-line px-3 text-[11px] disabled:bg-canvas"
                      />
                    </label>
                  ))}
                </div>
              </div>
            </div>
            <div className="border-t border-line p-5"><h3 className="text-[11px] font-bold">Preferensi notifikasi</h3><div className="mt-3 grid gap-2">{[
              ["orders","Pesanan baru"],["payments","Pembayaran"],["messages","Pesan pelanggan"],["marketing","Rekomendasi EOHub"]
            ].map(([key,label]) => <label key={key} className="flex items-center justify-between rounded-[9px] border border-line px-3 py-3 text-[9px]"><span>{label}</span><input type="checkbox" checked={settings[key as keyof typeof settings]} onChange={(event) => setSettings((current) => ({ ...current, [key]: event.target.checked }))} className="size-4 accent-electric" /></label>)}</div></div>
          </div>
        </section>
      )}

      {orderDetail && !confirmAction && (
        <div className="fixed inset-0 z-70 grid place-items-end bg-navy/35 p-0 min-[621px]:place-items-center min-[621px]:p-5">
          <section className="max-h-[92vh] w-full overflow-y-auto rounded-t-2xl bg-white p-5 shadow-2xl min-[621px]:max-w-170 min-[621px]:rounded-2xl">
            <div className="flex items-start justify-between"><div><p className="text-[8px] font-bold text-electric">Pesanan {orderDetail.id.slice(-8)}</p><h2 className="mt-1 text-[18px] font-bold">{orderDetail.eventName}</h2></div><button type="button" onClick={() => setOrderDetail(null)} className="grid size-9 place-items-center rounded-full bg-canvas" aria-label="Tutup detail pesanan"><X size={17} /></button></div>
            <div className="mt-5 grid gap-3 min-[621px]:grid-cols-2">{[
              ["Client", orderDetail.customerName],
              ["Email", orderDetail.customerEmail],
              ["Paket", orderDetail.packageName],
              ["Jenis acara", orderDetail.eventType],
              ["Tanggal", formatEventDate(orderDetail.eventDate)],
              ["Lokasi", orderDetail.location],
              ["Jumlah tamu", `${orderDetail.guestCount} orang`],
              ["Nilai paket", `${formatRupiah(orderDetail.packagePrice)} · belum dibayar`],
              ["Status", orderStatusLabel(orderDetail.status)],
            ].map(([label,value]) => <div key={label} className="rounded-[9px] border border-line p-3"><p className="text-[8px] text-muted">{label}</p><p className="mt-1 text-[10px] font-bold">{value}</p></div>)}</div>
            <div className="mt-4 rounded-[9px] bg-canvas p-3"><p className="text-[8px] font-bold">Catatan client</p><p className="mt-1 text-[9px] leading-relaxed text-muted">{orderDetail.note || "Tidak ada catatan tambahan."}</p></div>
            <p className="mt-3 rounded-[9px] border border-[#f1dfb8] bg-[#fffaf0] p-3 text-[9px] leading-relaxed text-[#6e5218]">Penerimaan hanya mengonfirmasi permintaan. Pembayaran belum tersedia dan tidak diproses.</p>
            {orderDetail.status === "PENDING" && (
              <div className="mt-5 flex justify-end gap-2">
                <button type="button" onClick={() => setConfirmAction("reject")} className="h-10 rounded-[9px] border border-[#efc9c9] px-4 text-[9px] font-semibold text-[#963f3f]">Tolak</button>
                <button type="button" onClick={() => setConfirmAction("accept")} className="h-10 rounded-[9px] bg-navy px-4 text-[9px] font-semibold text-white">Terima pesanan</button>
              </div>
            )}
            {orderDetail.status !== "PENDING" && <p className="mt-5 text-right text-[10px] font-semibold text-muted">Respons pesanan sudah disimpan.</p>}
          </section>
        </div>
      )}

      {confirmAction && orderDetail && (
        <div className="fixed inset-0 z-90 grid place-items-center bg-navy/35 p-5">
          <section className="w-full max-w-95 rounded-[14px] bg-white p-5">
            <h2 className="text-[14px] font-bold">{orderActionDetails[confirmAction].title}</h2>
            <p className="mt-2 text-[10px] leading-relaxed text-muted">
              Status pesanan akan disimpan ke database dan ditampilkan kepada client. Tidak ada pembayaran yang dilakukan.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setConfirmAction(null)} className="h-9 rounded-lg border border-line px-3 text-[9px] font-semibold">Batal</button>
              <button
                type="button"
                onClick={() => void respondToOrder()}
                disabled={orderResponseSaving}
                className="h-9 rounded-lg bg-navy px-3 text-[9px] font-semibold text-white disabled:opacity-60"
              >
                {orderResponseSaving ? "Menyimpan…" : orderActionDetails[confirmAction].label}
              </button>
            </div>
          </section>
        </div>
      )}

      {transactionDetail && (
        <div className="fixed inset-0 z-90 grid place-items-center bg-navy/35 p-5"><section className="w-full max-w-107.5 rounded-[14px] bg-white p-5"><div className="flex items-start justify-between"><div><p className="text-[8px] text-muted">{transactionDetail.id}</p><h2 className="mt-1 text-[15px] font-bold">{formatRupiah(transactionDetail.amount)}</h2></div><button type="button" onClick={() => setTransactionDetail(null)} className="grid size-9 place-items-center rounded-full bg-canvas" aria-label="Tutup detail transaksi"><X size={16} /></button></div><div className="mt-5 grid gap-3 rounded-[9px] border border-line p-4 text-[9px]"><p className="flex justify-between"><span className="text-muted">Pelanggan</span><strong>{transactionDetail.name}</strong></p><p className="flex justify-between"><span className="text-muted">Acara</span><strong>{transactionDetail.event}</strong></p><p className="flex justify-between"><span className="text-muted">Metode</span><strong>{transactionDetail.method}</strong></p><p className="flex justify-between"><span className="text-muted">Status</span><Status value={transactionDetail.status} /></p></div></section></div>
      )}
    </div>
  );
}
