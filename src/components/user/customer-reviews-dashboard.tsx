"use client";

import Image from "next/image";
import Link from "next/link";
import {
  AlertCircle,
  CalendarDays,
  Check,
  LoaderCircle,
  MessageSquareText,
  PackageCheck,
  Search,
  Star,
  X,
} from "lucide-react";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import { catalogPackages } from "@/components/pages/packages/catalog-data";
import {
  readLocalReviews,
  saveLocalReview,
  type LocalReview,
} from "@/components/profile/review-history";

type OrderStatus = "PENDING" | "ACCEPTED" | "REJECTED";

type CustomerPackageOrder = {
  id: string;
  vendorPackageId: string | null;
  packageName: string;
  packagePrice: number;
  eventName: string;
  eventType: string;
  eventDate: string;
  createdAt: string;
  status: OrderStatus;
  paymentStatus?: string | null;
  paidAt?: string | null;
  vendorName: string;
  isSimulation?: boolean;
  review?: {
    id: string;
    rating: number;
    body: string;
    vendorReply: string | null;
    createdAt: string;
  } | null;
};

type ApiPackageOrder = Omit<
  CustomerPackageOrder,
  "vendorName" | "isSimulation"
> & {
  vendorProfile: { businessName: string };
};

type ReviewFilter = "all" | "unreviewed" | "reviewed";

const reviewLabels: Record<number, string> = {
  1: "Sangat mengecewakan",
  2: "Kurang memuaskan",
  3: "Cukup sesuai harapan",
  4: "Memuaskan",
  5: "Sangat memuaskan",
};
const simulationEnabled = process.env.NODE_ENV === "development";
const simulationOrders: CustomerPackageOrder[] = [
  {
    id: "eohub-demo-review-order",
    vendorPackageId: "wedding-essential-jogja",
    packageName: "Wedding Essential Jogja",
    packagePrice: 88500000,
    eventName: "Resepsi Simulasi",
    eventType: "Pernikahan",
    eventDate: "2025-06-15",
    createdAt: "2025-01-15T00:00:00.000Z",
    status: "ACCEPTED",
    vendorName: "EOHub Demo",
    isSimulation: true,
  },
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isValidOrder(value: unknown): value is ApiPackageOrder {
  if (!isRecord(value) || !isRecord(value.vendorProfile)) return false;
  const status =
    value.status === "PENDING" ||
    value.status === "ACCEPTED" ||
    value.status === "REJECTED";

  const review = value.review;
  const validReview = review === null || review === undefined || (
    isRecord(review) &&
    typeof review.id === "string" &&
    typeof review.rating === "number" &&
    typeof review.body === "string" &&
    (review.vendorReply === null || typeof review.vendorReply === "string") &&
    typeof review.createdAt === "string"
  );

  return (
    typeof value.id === "string" &&
    (typeof value.vendorPackageId === "string" || value.vendorPackageId === null) &&
    typeof value.packageName === "string" &&
    typeof value.packagePrice === "number" &&
    typeof value.eventName === "string" &&
    typeof value.eventType === "string" &&
    typeof value.eventDate === "string" &&
    typeof value.createdAt === "string" &&
    status &&
    validReview &&
    typeof value.vendorProfile.businessName === "string" &&
    (value.paymentStatus === undefined ||
      value.paymentStatus === null ||
      typeof value.paymentStatus === "string") &&
    (value.paidAt === undefined ||
      value.paidAt === null ||
      typeof value.paidAt === "string")
  );
}

function parseOrders(value: unknown): CustomerPackageOrder[] {
  if (!isRecord(value) || value.ok !== true || !Array.isArray(value.orders)) {
    throw new Error(
      isRecord(value) && typeof value.error === "string"
        ? value.error
        : "Riwayat pesanan tidak dapat dibaca.",
    );
  }
  if (!value.orders.every(isValidOrder)) {
    throw new Error("Format riwayat pesanan tidak sesuai.");
  }

  return value.orders.map((order) => ({
    id: order.id,
    vendorPackageId: order.vendorPackageId,
    packageName: order.packageName,
    packagePrice: order.packagePrice,
    eventName: order.eventName,
    eventType: order.eventType,
    eventDate: order.eventDate,
    createdAt: order.createdAt,
    status: order.status,
    paymentStatus: order.paymentStatus,
    paidAt: order.paidAt,
    vendorName: order.vendorProfile.businessName,
    review: order.review,
  }));
}

function hasConfirmedPayment(order: CustomerPackageOrder): boolean {
  const status = order.paymentStatus?.trim().toUpperCase();
  if (status === "CONFIRMED" || status === "PAID") return true;
  return Boolean(order.paidAt && !Number.isNaN(Date.parse(order.paidAt)));
}

function getTodayInJakarta(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function hasEventDatePassed(eventDate: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(eventDate)) return false;
  const parsedDate = new Date(`${eventDate}T00:00:00.000Z`);
  if (
    Number.isNaN(parsedDate.getTime()) ||
    parsedDate.toISOString().slice(0, 10) !== eventDate
  ) {
    return false;
  }
  return eventDate < getTodayInJakarta();
}

function canReviewOrder(order: CustomerPackageOrder): boolean {
  return (
    Boolean(order.vendorPackageId) &&
    hasEventDatePassed(order.eventDate) &&
    (order.isSimulation === true || order.status === "ACCEPTED")
  );
}

function formatPrice(value: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

function formatDate(value: string): string {
  const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  const date = dateOnly
    ? new Date(
        Number(dateOnly[1]),
        Number(dateOnly[2]) - 1,
        Number(dateOnly[3]),
      )
    : new Date(value);
  if (Number.isNaN(date.getTime())) return "Tanggal tidak tersedia";
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

function RatingStars({
  rating,
  size = 14,
}: {
  rating: number;
  size?: number;
}) {
  return (
    <span
      className="inline-flex items-center gap-0.5"
      aria-label={`Rating ${rating} dari 5`}
    >
      {[1, 2, 3, 4, 5].map((value) => (
        <Star
          key={value}
          size={size}
          fill={value <= rating ? "currentColor" : "none"}
          className={value <= rating ? "text-[#e7ac35]" : "text-[#cbd3df]"}
          aria-hidden="true"
        />
      ))}
    </span>
  );
}

function orderReview(reviews: LocalReview[], orderId: string) {
  return reviews.find((review) => review.orderId === orderId);
}

export default function CustomerReviewsDashboard({
  userId,
}: {
  userId: string;
}) {
  const [orders, setOrders] = useState<CustomerPackageOrder[]>([]);
  const [reviews, setReviews] = useState<LocalReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [orderError, setOrderError] = useState("");
  const [reviewError, setReviewError] = useState("");
  const [filter, setFilter] = useState<ReviewFilter>("all");
  const [search, setSearch] = useState("");
  const [activeOrderId, setActiveOrderId] = useState("");
  const [rating, setRating] = useState(0);
  const [reviewText, setReviewText] = useState("");
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [savedReview, setSavedReview] = useState<LocalReview | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let active = true;
    let localReviews: LocalReview[] = [];
    let localReviewError = "";

    try {
      localReviews = readLocalReviews(userId);
    } catch (error) {
      localReviewError =
        error instanceof Error
          ? error.message
          : "Ulasan lokal tidak dapat dibaca.";
    }

    async function loadOrders() {
      try {
        const response = await fetch("/api/package-orders", {
          cache: "no-store",
        });
        const result: unknown = await response.json();
        if (!response.ok) {
          throw new Error(
            isRecord(result) && typeof result.error === "string"
              ? result.error
              : "Riwayat pesanan gagal dimuat.",
          );
        }
        if (active) {
          if (localReviewError) setReviewError(localReviewError);
          const loadedOrders = parseOrders(result);
          setOrders(loadedOrders);
          const persistedReviews = loadedOrders.flatMap((order) => {
            if (!order.review) return [];
            return [{
              id: order.review.id,
              orderId: order.id,
              packageId: order.vendorPackageId ?? undefined,
              packageName: order.packageName,
              category: order.eventType,
              packagePrice: order.packagePrice,
              eventDate: order.eventDate,
              eventName: order.eventName,
              rating: order.review.rating,
              review: order.review.body,
              vendorReply: order.review.vendorReply,
              createdAt: order.review.createdAt,
            }];
          });
          setReviews([...persistedReviews, ...localReviews]);
        }
      } catch (error) {
        if (active) {
          if (localReviewError) setReviewError(localReviewError);
          setOrderError(
            error instanceof Error
              ? error.message
              : "Riwayat pesanan gagal dimuat.",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadOrders();

    return () => {
      active = false;
    };
  }, [userId]);

  const visibleOrders = useMemo(
    () => [...orders, ...(simulationEnabled ? simulationOrders : [])],
    [orders],
  );
  const activeOrder = visibleOrders.find((order) => order.id === activeOrderId);
  useEffect(() => {
    if (!activeOrder) return;
    closeButtonRef.current?.focus();
    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") setActiveOrderId("");
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeOrder]);

  const filteredOrders = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase("id-ID");
    return visibleOrders.filter((order) => {
      const review = orderReview(reviews, order.id);
      if (filter === "reviewed" && !review) return false;
      if (filter === "unreviewed" && review) return false;
      if (!normalizedSearch) return true;
      return [
        order.packageName,
        order.vendorName,
        order.eventName,
        order.eventType,
        order.id,
      ].some((value) => value.toLocaleLowerCase("id-ID").includes(normalizedSearch));
    });
  }, [filter, visibleOrders, reviews, search]);

  function openReview(order: CustomerPackageOrder) {
    if (orderReview(reviews, order.id)) {
      setSavedReview(orderReview(reviews, order.id) ?? null);
      setRating(0);
      setReviewText("");
      setFormError("");
      setActiveOrderId(order.id);
      return;
    }
    if (!canReviewOrder(order)) return;
    setSavedReview(null);
    setRating(0);
    setReviewText("");
    setFormError("");
    setActiveOrderId(order.id);
  }

  function handleRatingKeyDown(
    event: ReactKeyboardEvent<HTMLDivElement>,
  ) {
    const radios = Array.from(
      event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="radio"]'),
    );
    const currentIndex = radios.findIndex(
      (radio) => radio === document.activeElement,
    );
    let nextIndex = currentIndex;
    if (event.key === "ArrowRight" || event.key === "ArrowUp") {
      nextIndex = Math.min(radios.length - 1, currentIndex + 1);
    } else if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
      nextIndex = Math.max(0, currentIndex - 1);
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = radios.length - 1;
    } else {
      return;
    }
    event.preventDefault();
    if (radios[nextIndex]) {
      setRating(nextIndex + 1);
      radios[nextIndex].focus();
    }
  }

  async function submitReview() {
    const packageId = activeOrder?.vendorPackageId;
    if (!activeOrder || !packageId || !canReviewOrder(activeOrder)) {
      setFormError(
        "Ulasan hanya tersedia setelah acara selesai dan persyaratan pesanan terpenuhi.",
      );
      return;
    }
    const text = reviewText.trim();
    if (rating < 1 || rating > 5) {
      setFormError("Pilih rating dari 1 sampai 5 bintang.");
      return;
    }
    if (text.length < 20) {
      setFormError("Tulis ulasan minimal 20 karakter.");
      return;
    }
    if (text.length > 1000) {
      setFormError("Ulasan maksimal 1.000 karakter.");
      return;
    }

    setSubmitting(true);
    setFormError("");
    try {
      let review: LocalReview;
      if (activeOrder.isSimulation) {
        review = {
          id: `${activeOrder.id}-review`,
          orderId: activeOrder.id,
          packageId,
          packageName: activeOrder.packageName,
          category: activeOrder.eventType,
          packagePrice: activeOrder.packagePrice,
          eventDate: activeOrder.eventDate,
          eventName: activeOrder.eventName,
          rating,
          review: text,
          createdAt: new Date().toISOString(),
          isSimulation: true,
        };
        saveLocalReview(userId, review);
      } else {
        const response = await fetch(
          `/api/package-orders/${encodeURIComponent(activeOrder.id)}/review`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ rating, review: text }),
          },
        );
        const result: unknown = await response.json();
        if (
          !response.ok ||
          !isRecord(result) ||
          result.ok !== true ||
          !isRecord(result.review) ||
          typeof result.review.id !== "string" ||
          typeof result.review.createdAt !== "string"
        ) {
          throw new Error(
            isRecord(result) && typeof result.error === "string"
              ? result.error
              : "Ulasan gagal dikirim.",
          );
        }
        review = {
          id: result.review.id,
          orderId: activeOrder.id,
          packageId,
          packageName: activeOrder.packageName,
          category: activeOrder.eventType,
          packagePrice: activeOrder.packagePrice,
          eventDate: activeOrder.eventDate,
          eventName: activeOrder.eventName,
          rating,
          review: text,
          vendorReply:
            typeof result.review.vendorReply === "string"
              ? result.review.vendorReply
              : null,
          createdAt: result.review.createdAt,
        };
      }

      setReviews((current) => [
        review,
        ...current.filter((item) => item.orderId !== activeOrder.id),
      ]);
      setSavedReview(review);
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : "Ulasan gagal disimpan.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  const eligibleCount = orders.filter(canReviewOrder).length;
  const paymentStatusAvailable = orders.some(
    (order) => order.paymentStatus != null || order.paidAt != null,
  );
  const savedCount = orders.filter(
    (order) => Boolean(orderReview(reviews, order.id)),
  ).length;

  return (
    <section className="space-y-5">
      <header className="rounded-[14px] border border-line bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[.13em] text-electric">
              Aktivitas pembelian
            </p>
            <h1 className="mt-1 text-[21px] font-bold tracking-[-.03em] text-navy sm:text-[24px]">
              Rating & ulasan
            </h1>
            <p className="mt-2 max-w-[620px] text-[11px] leading-5 text-muted">
              Ulasan tersedia setelah tanggal acara terlewati dan persyaratan
              pesanan terpenuhi. Untuk pesanan nyata, persetujuan vendor saja
              belum menjadi bukti pembayaran.
            </p>
          </div>
          <Link
            href="/packages"
            className="inline-flex min-h-9 items-center gap-2 rounded-[8px] border border-line px-3 text-[10px] font-semibold text-navy transition-colors hover:border-electric hover:text-electric"
          >
            Jelajahi paket
          </Link>
        </div>

        <div className="mt-5 grid grid-cols-3 divide-x divide-line border-t border-line pt-4">
          <div className="pr-3">
            <p className="text-[19px] font-bold text-navy">{orders.length}</p>
            <p className="text-[9px] text-muted">Pesanan nyata</p>
          </div>
          <div className="px-3">
            <p className="text-[19px] font-bold text-navy">{eligibleCount}</p>
            <p className="text-[9px] text-muted">Layak diulas</p>
          </div>
          <div className="pl-3">
            <p className="text-[19px] font-bold text-navy">{savedCount}</p>
            <p className="text-[9px] text-muted">Ulasan nyata tersimpan</p>
          </div>
        </div>
      </header>

      {simulationEnabled && (
        <aside className="flex gap-3 rounded-[10px] border border-[#d6e2ff] bg-[#f3f6ff] p-4 text-[10px] leading-[1.65] text-[#314c82]">
          <AlertCircle
            size={16}
            className="mt-0.5 shrink-0"
            aria-hidden="true"
          />
          <p>
            Mode simulasi development aktif. Satu pesanan contoh dengan tanggal
            acara yang sudah lewat tersedia untuk menguji alur rating tanpa
            konfirmasi vendor. Simulasi ditandai khusus, hanya tersimpan di
            browser ini, dan tidak dihitung sebagai ulasan nyata.
          </p>
        </aside>
      )}

      <aside className="flex gap-3 rounded-[10px] border border-[#f0dfb8] bg-[#fffaf0] p-4 text-[10px] leading-[1.65] text-[#755a28]">
        <AlertCircle size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
        <p>
          Ulasan saat ini disimpan hanya di browser ini dan tidak dipublikasikan
          ke halaman paket.{" "}
          {paymentStatusAvailable
            ? "Status pembayaran yang belum secara eksplisit terkonfirmasi tidak digunakan sebagai syarat ulasan."
            : "Riwayat pesanan saat ini belum menyertakan status pembayaran, sehingga rating baru bisa diberikan jika sistem mengirim status "}
          {!paymentStatusAvailable && (
            <>
              <strong>CONFIRMED</strong> atau <strong>PAID</strong>.
            </>
          )}
        </p>
      </aside>

      {orderError && (
        <p
          role="alert"
          className="rounded-[9px] border border-[#f2d1cc] bg-[#fff5f3] px-4 py-3 text-[10px] text-[#8b3025]"
        >
          {orderError}
        </p>
      )}
      {reviewError && (
        <p
          role="alert"
          className="rounded-[9px] border border-[#f2d1cc] bg-[#fff5f3] px-4 py-3 text-[10px] text-[#8b3025]"
        >
          {reviewError}
        </p>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2" aria-label="Filter ulasan">
          {(
            [
              ["all", "Semua pesanan"],
              ["unreviewed", "Belum diulas"],
              ["reviewed", "Sudah diulas"],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              aria-pressed={filter === value}
              onClick={() => setFilter(value)}
              className={`min-h-8 rounded-full px-3 text-[10px] font-semibold transition-colors ${
                filter === value
                  ? "bg-navy text-white"
                  : "border border-line bg-white text-muted hover:text-navy"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <label className="relative block w-full sm:max-w-[260px]">
          <Search
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
          <span className="sr-only">Cari pesanan atau paket</span>
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Cari paket, vendor, atau acara"
            className="h-9 w-full rounded-[8px] border border-line bg-white pl-9 pr-3 text-[10px] text-navy outline-none placeholder:text-muted focus:border-electric"
          />
        </label>
      </div>

      {loading ? (
        <div
          role="status"
          className="rounded-[12px] border border-line bg-white px-4 py-10 text-center text-[11px] text-muted"
        >
          Memuat riwayat pesanan…
        </div>
      ) : !orderError && filteredOrders.length === 0 ? (
        <div className="rounded-[12px] border border-dashed border-[#cbd3df] bg-white px-5 py-10 text-center">
          <PackageCheck
            size={25}
            className="mx-auto text-[#8b98aa]"
            aria-hidden="true"
          />
          <h2 className="mt-3 text-[13px] font-semibold text-navy">
            {visibleOrders.length === 0
              ? "Belum ada pesanan paket"
              : "Tidak ada pesanan yang cocok"}
          </h2>
          <p className="mx-auto mt-2 max-w-[360px] text-[10px] leading-5 text-muted">
            {visibleOrders.length === 0
              ? "Pesanan paket yang dibuat melalui akun ini akan tampil di sini."
              : "Coba ubah kata pencarian atau filter yang dipilih."}
          </p>
          {visibleOrders.length === 0 && (
            <Link
              href="/packages"
              className="mt-4 inline-flex min-h-9 items-center rounded-[8px] bg-navy px-4 text-[10px] font-semibold text-white hover:bg-electric"
            >
              Lihat katalog paket
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {filteredOrders.map((order) => {
            const existingReview = orderReview(reviews, order.id);
            const paymentConfirmed = hasConfirmedPayment(order);
            const eventPassed = hasEventDatePassed(order.eventDate);
            const canReview = canReviewOrder(order);
            const matchingCatalogPackage = catalogPackages.find(
              (item) => item.slug === order.vendorPackageId,
            );
            const orderStatusLabel = order.isSimulation
              ? "Simulasi"
              : order.status === "ACCEPTED"
                ? "Disetujui vendor"
                : order.status === "REJECTED"
                  ? "Ditolak vendor"
                  : "Menunggu respons";

            return (
              <article
                key={order.id}
                className="overflow-hidden rounded-[12px] border border-line bg-white"
              >
                <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:p-5">
                  <div className="relative h-[92px] w-full shrink-0 overflow-hidden rounded-[9px] bg-[#f1f4f8] sm:h-[88px] sm:w-[116px]">
                    {matchingCatalogPackage?.images[0] ? (
                      <Image
                        src={matchingCatalogPackage.images[0]}
                        alt={matchingCatalogPackage.name}
                        fill
                        sizes="116px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full flex-col items-center justify-center gap-1 text-[#8794a7]">
                        <PackageCheck size={23} aria-hidden="true" />
                        <span className="text-[8px]">Foto belum tersedia</span>
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-[#f1f4f8] px-2.5 py-1 text-[9px] font-semibold text-[#56657a]">
                        {order.eventType}
                      </span>
                      <span className="rounded-full bg-[#f1f4f8] px-2.5 py-1 text-[9px] font-medium text-[#56657a]">
                        {orderStatusLabel}
                      </span>
                      {order.isSimulation && (
                        <span className="rounded-full bg-[#fff4df] px-2.5 py-1 text-[9px] font-semibold text-[#8a5a00]">
                          Data simulasi
                        </span>
                      )}
                      {existingReview && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#edf7f0] px-2.5 py-1 text-[9px] font-semibold text-[#36734a]">
                          <Check size={11} aria-hidden="true" />
                          Sudah diulas
                        </span>
                      )}
                    </div>
                    <h2 className="mt-2 truncate text-[14px] font-semibold text-navy">
                      {order.packageName}
                    </h2>
                    <p className="mt-1 truncate text-[10px] text-muted">
                      {order.vendorName} · Acara: {order.eventName}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[9px] text-muted">
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarDays size={12} aria-hidden="true" />
                        Dipesan {formatDate(order.createdAt)}
                      </span>
                      <span>Acara {formatDate(order.eventDate)}</span>
                      <span className="font-semibold text-navy">
                        {formatPrice(order.packagePrice)}
                      </span>
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[9px]">
                      <span
                        className={
                          order.isSimulation
                            ? "font-medium text-[#8a5a00]"
                            : paymentConfirmed
                              ? "font-medium text-[#36734a]"
                              : "font-medium text-[#8b6631]"
                        }
                      >
                        {order.isSimulation
                          ? "Pesanan contoh · pembayaran disimulasikan"
                          : paymentConfirmed
                            ? "Pembayaran terkonfirmasi"
                            : "Status pembayaran belum terkonfirmasi"}
                      </span>
                      <span className="text-muted">· Pesanan {order.id}</span>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-col gap-2 sm:w-[138px]">
                    {existingReview ? (
                      <button
                        type="button"
                        onClick={() => openReview(order)}
                        className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-[8px] border border-line px-3 text-[10px] font-semibold text-navy transition-colors hover:border-electric hover:text-electric"
                      >
                        <Star
                          size={13}
                          fill="currentColor"
                          className="text-[#e7ac35]"
                          aria-hidden="true"
                        />
                        Lihat ulasan
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={!canReview}
                        onClick={() => openReview(order)}
                        title={
                          order.isSimulation
                            ? "Simulasi tersedia untuk menguji formulir ulasan."
                            : !eventPassed
                              ? "Ulasan tersedia setelah tanggal acara terlewati."
                              : order.status !== "ACCEPTED"
                                ? "Ulasan tersedia setelah vendor menerima pesanan."
                                : !order.vendorPackageId
                                  ? "Paket tidak lagi terhubung ke pesanan ini."
                                  : undefined
                        }
                        className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-[8px] bg-navy px-3 text-[10px] font-semibold text-white transition-colors enabled:hover:bg-electric disabled:cursor-not-allowed disabled:bg-[#e8ebf0] disabled:text-[#7b8797]"
                      >
                        <Star size={13} aria-hidden="true" />
                        Beri ulasan
                      </button>
                    )}
                    {order.vendorPackageId && (
                      <Link
                        href={`/packages/${encodeURIComponent(order.vendorPackageId)}`}
                        className="inline-flex min-h-8 items-center justify-center text-[9px] font-medium text-muted hover:text-electric"
                      >
                        Lihat detail paket
                      </Link>
                    )}
                  </div>
                </div>
                {existingReview && (
                  <div className="border-t border-line bg-[#fbfcfd] px-4 py-3 sm:px-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <RatingStars rating={existingReview.rating} />
                      <span className="text-[9px] text-muted">
                        Disimpan {formatDate(existingReview.createdAt)}
                      </span>
                    </div>
                    <p className="mt-2 line-clamp-2 text-[10px] leading-[1.7] text-[#59677a]">
                      {existingReview.review}
                    </p>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {activeOrder && (
        <div className="fixed inset-0 z-[80] flex items-end justify-center bg-[#101c2db3] p-0 sm:items-center sm:p-5">
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="review-dialog-title"
            onKeyDown={(event) => {
              if (event.key !== "Tab" || !dialogRef.current) return;
              const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
                'button:not([disabled]), textarea, input, a[href]',
              );
              if (focusable.length === 0) return;
              const first = focusable[0];
              const last = focusable[focusable.length - 1];
              if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last.focus();
              } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first.focus();
              }
            }}
            className="max-h-[min(90dvh,760px)] w-full max-w-[560px] overflow-y-auto rounded-t-[16px] bg-white shadow-[0_24px_70px_rgb(0_0_0_/_25%)] sm:rounded-[16px]"
          >
            <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-line bg-white px-5 py-4">
              <div>
                <p className="text-[9px] font-semibold uppercase tracking-[.12em] text-electric">
                  {savedReview ? "Ulasan tersimpan" : "Pengalaman Anda"}
                </p>
                <h2
                  id="review-dialog-title"
                  className="mt-1 text-[16px] font-bold text-navy"
                >
                  {savedReview ? "Detail ulasan" : "Beri rating & ulasan"}
                </h2>
              </div>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={() => setActiveOrderId("")}
                aria-label="Tutup form ulasan"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-muted hover:bg-canvas hover:text-navy"
              >
                <X size={16} aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-5 px-5 py-5">
              <div className="rounded-[9px] bg-canvas p-3.5">
                <p className="text-[12px] font-semibold text-navy">
                  {activeOrder.packageName}
                </p>
                <p className="mt-1 text-[10px] text-muted">
                  {activeOrder.vendorName} · {activeOrder.eventName}
                </p>
              </div>

              {savedReview ? (
                <article>
                  {savedReview.isSimulation ? (
                    <p className="mb-3 inline-flex rounded-full bg-[#fff4df] px-2.5 py-1 text-[9px] font-semibold text-[#8a5a00]">
                      Simulasi lokal · bukan ulasan pembelian nyata
                    </p>
                  ) : (
                    <p className="mb-3 inline-flex rounded-full bg-[#edf7f0] px-2.5 py-1 text-[9px] font-semibold text-[#36734a]">
                      Ulasan terkirim
                    </p>
                  )}
                  <div className="flex items-center gap-3">
                    <RatingStars rating={savedReview.rating} size={18} />
                    <span className="text-[11px] font-semibold text-navy">
                      {reviewLabels[savedReview.rating]}
                    </span>
                  </div>
                  <p className="mt-4 whitespace-pre-wrap text-[11px] leading-[1.8] text-[#4c5b6d]">
                    {savedReview.review}
                  </p>
                  {savedReview.vendorReply && (
                    <div className="mt-4 rounded-[8px] border border-line bg-canvas px-3 py-3">
                      <p className="text-[9px] font-semibold text-navy">Balasan vendor</p>
                      <p className="mt-1 whitespace-pre-wrap text-[10px] leading-5 text-muted">
                        {savedReview.vendorReply}
                      </p>
                    </div>
                  )}
                  <p className={`mt-4 rounded-[8px] px-3 py-2 text-[9px] leading-4 ${
                    savedReview.isSimulation
                      ? "bg-[#fffaf0] text-[#755a28]"
                      : "bg-[#edf7f0] text-[#36734a]"
                  }`}>
                    {savedReview.isSimulation
                      ? "Ulasan ini hanya tersimpan di browser dan tidak ditampilkan kepada publik."
                      : "Ulasan tersimpan pada pesanan ini dan ditampilkan pada halaman paket."}
                  </p>
                </article>
              ) : (
                <>
                  {activeOrder.isSimulation && (
                    <p className="rounded-[8px] bg-[#fffaf0] px-3 py-2 text-[9px] leading-4 text-[#755a28]">
                      Anda sedang menguji pesanan contoh. Ulasan ini tidak
                      mewakili transaksi nyata dan tidak akan dipublikasikan.
                    </p>
                  )}
                  <fieldset>
                    <legend className="text-[11px] font-semibold text-navy">
                      Bagaimana pengalaman Anda?
                    </legend>
                    <div
                      role="radiogroup"
                      aria-label="Pilih rating dari 1 sampai 5 bintang"
                      onKeyDown={handleRatingKeyDown}
                      className="mt-3 flex items-center gap-1"
                    >
                      {[1, 2, 3, 4, 5].map((value) => (
                        <button
                          key={value}
                          type="button"
                          role="radio"
                          aria-checked={rating === value}
                          aria-label={`${value} dari 5 bintang, ${reviewLabels[value]}`}
                          tabIndex={
                            rating === value || (rating === 0 && value === 1)
                              ? 0
                              : -1
                          }
                          onClick={() => setRating(value)}
                          className="rounded p-1 text-[#e7ac35] outline-none focus-visible:ring-2 focus-visible:ring-electric focus-visible:ring-offset-2"
                        >
                          <Star
                            size={27}
                            fill={value <= rating ? "currentColor" : "none"}
                            aria-hidden="true"
                          />
                        </button>
                      ))}
                      {rating > 0 && (
                        <span className="ml-2 text-[10px] font-medium text-muted">
                          {reviewLabels[rating]}
                        </span>
                      )}
                    </div>
                  </fieldset>

                  <label className="block">
                    <span className="text-[11px] font-semibold text-navy">
                      Ceritakan pengalaman Anda
                    </span>
                    <textarea
                      value={reviewText}
                      onChange={(event) => setReviewText(event.target.value)}
                      maxLength={1000}
                      rows={5}
                      placeholder="Apa yang paling membantu? Adakah hal yang perlu diketahui calon pembeli?"
                      className="mt-2 w-full resize-y rounded-[9px] border border-line px-3.5 py-3 text-[11px] leading-[1.7] text-navy outline-none placeholder:text-[#97a1b0] focus:border-electric"
                    />
                    <span className="mt-1 flex justify-between text-[9px] text-muted">
                      <span>Minimal 20 karakter</span>
                      <span>{reviewText.length}/1.000</span>
                    </span>
                  </label>
                </>
              )}

              {formError && (
                <p
                  role="alert"
                  className="rounded-[8px] bg-[#fff3f1] px-3 py-2 text-[10px] text-[#8b3025]"
                >
                  {formError}
                </p>
              )}

              <p className="flex gap-2 rounded-[8px] border border-line px-3 py-2.5 text-[9px] leading-4 text-muted">
                <MessageSquareText
                  size={14}
                  className="mt-0.5 shrink-0"
                  aria-hidden="true"
                />
                Rating ini hanya tersimpan di browser Anda. EOHub belum
                menyediakan publikasi atau verifikasi ulasan di server.
              </p>
            </div>

            <div className="sticky bottom-0 flex justify-end gap-2 border-t border-line bg-white px-5 py-4">
              {savedReview ? (
                <button
                  type="button"
                  onClick={() => setActiveOrderId("")}
                  className="min-h-9 rounded-[8px] bg-navy px-4 text-[10px] font-semibold text-white hover:bg-electric"
                >
                  Selesai
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => setActiveOrderId("")}
                    className="min-h-9 rounded-[8px] border border-line px-4 text-[10px] font-semibold text-muted hover:text-navy"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={submitReview}
                    className="inline-flex min-h-9 items-center gap-2 rounded-[8px] bg-navy px-4 text-[10px] font-semibold text-white transition-colors hover:bg-electric disabled:cursor-wait disabled:opacity-60"
                  >
                    {submitting ? (
                      <>
                        <LoaderCircle
                          size={13}
                          className="animate-spin"
                          aria-hidden="true"
                        />
                        Menyimpan…
                      </>
                    ) : (
                      "Simpan ulasan"
                    )}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
