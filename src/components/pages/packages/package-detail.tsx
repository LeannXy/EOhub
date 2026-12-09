"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  MapPin,
  Star,
  Users,
  CalendarDays,
  Heart,
  ShieldCheck,
} from "lucide-react";
import { useState } from "react";
import { Container } from "../../site/ui";
import {
  catalogPackages,
  getPackageDisplayReviews,
  type CatalogPackage,
} from "./catalog-data";
import {
  useClientAccount,
  useSavedPackages,
} from "@/components/saved-packages/use-saved-packages";
import type { SavedPackage } from "@/lib/saved-packages";

function formatPrice(price: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(price);
}

function RatingStars({
  rating,
  size = 15,
}: {
  rating: number;
  size?: number;
}) {
  const fillPercentage = `${Math.max(0, Math.min(5, rating)) * 20}%`;

  return (
    <span
      className="relative inline-flex text-[#d5dbe5]"
      role="img"
      aria-label={`Rating ${rating.toFixed(1)} dari 5`}
    >
      <span className="inline-flex gap-0.5">
        {Array.from({ length: 5 }, (_, index) => (
          <Star key={index} size={size} fill="white" aria-hidden="true" />
        ))}
      </span>
      <span
        className="absolute inset-y-0 left-0 inline-flex overflow-hidden text-[#f0b429]"
        style={{ width: fillPercentage }}
        aria-hidden="true"
      >
        <span className="inline-flex w-max gap-0.5">
          {Array.from({ length: 5 }, (_, index) => (
            <Star key={index} size={size} fill="currentColor" />
          ))}
        </span>
      </span>
    </span>
  );
}

export default function PackageDetail({
  item,
  relatedPackages,
}: {
  item: CatalogPackage;
  relatedPackages?: CatalogPackage[];
}) {
  const [activeImage, setActiveImage] = useState(0);
  const [reviewFilter, setReviewFilter] = useState<
    "all" | "highest" | "lowest" | "latest"
  >("all");
  const { user, authError } = useClientAccount();
  const userId = user?.role === "USER" ? user.id : null;
  const { favorites, storageError, toggle } = useSavedPackages(userId);
  const savedPackage: SavedPackage = {
    id: item.slug,
    name: item.name,
    category: item.category,
    vendorName: item.vendor,
    price: item.price,
    imageUrl: item.images[0],
    href: `/packages/${encodeURIComponent(item.slug)}`,
    ...(item.vendorVerified
      ? { bookingHref: `/packages/${encodeURIComponent(item.slug)}/booking` }
      : {}),
  };
  const isFavorite = favorites.some((savedItem) => savedItem.id === item.slug);
  const packageSource = relatedPackages ?? catalogPackages;
  const related = packageSource
    .filter(
      (packageItem) =>
        packageItem.slug !== item.slug &&
        packageItem.category === item.category,
    )
    .slice(0, 3);
  const fallbackRelated = related.length
    ? related
    : packageSource.filter((packageItem) => packageItem.slug !== item.slug).slice(0, 3);
  const displayReviews = getPackageDisplayReviews(item);
  const visibleReviews = [...displayReviews];
  if (reviewFilter === "highest") {
    visibleReviews.sort((a, b) => b.rating - a.rating);
  } else if (reviewFilter === "lowest") {
    visibleReviews.sort((a, b) => a.rating - b.rating);
  } else if (reviewFilter === "latest") {
    visibleReviews.sort((a, b) => {
        const aDate = Date.parse(a.createdAt ?? "");
        const bDate = Date.parse(b.createdAt ?? "");
        if (!Number.isNaN(aDate) && !Number.isNaN(bDate)) return bDate - aDate;
        return b.date.localeCompare(a.date, "id");
    });
  }
  const averageRating =
    item.isDemo && displayReviews.length > 0
      ? displayReviews.reduce((total, review) => total + review.rating, 0) /
        displayReviews.length
      : item.reviewCount > 0
        ? item.rating
        : 0;
  const ratingDistribution = [5, 4, 3, 2, 1].map((rating) => ({
    rating,
    count: displayReviews.filter((review) => Math.floor(review.rating) === rating).length,
  }));

  return (
    <main className="bg-canvas">
      <Container className="py-6 min-[621px]:py-8">
        <nav
          aria-label="Breadcrumb"
          className="mb-5 flex items-center gap-2 text-[10px] text-muted"
        >
          <Link href="/packages" className="flex items-center gap-1 hover:text-electric">
            <ArrowLeft size={13} aria-hidden="true" />
            Paket Acara
          </Link>
          <span>/</span>
          <span className="max-w-[220px] truncate font-semibold text-navy">
            {item.name}
          </span>
        </nav>

        <div className="grid items-start gap-5 min-[901px]:grid-cols-[1.55fr_.75fr] min-[901px]:gap-7">
          <div className="contents">
            <div className="order-1 min-[901px]:col-start-1 min-[901px]:row-start-1">
            <div className="relative h-[260px] overflow-hidden rounded-[18px] bg-[#e8eaee] min-[621px]:h-[420px]">
              <Image
                src={item.images[activeImage]}
                alt={`${item.name}, tampilan ${activeImage + 1}`}
                fill
                priority
                sizes="(max-width: 900px) 100vw, 62vw"
                className="object-cover"
              />
            </div>
            <div className="mt-3 grid grid-cols-3 gap-3">
              {item.images.map((image, index) => (
                <button
                  type="button"
                  key={image}
                  onClick={() => setActiveImage(index)}
                  aria-label={`Lihat gambar ${index + 1}`}
                  aria-pressed={activeImage === index}
                  className={`relative h-[72px] overflow-hidden rounded-[10px] border-2 min-[621px]:h-[96px] ${
                    activeImage === index
                      ? "border-electric"
                      : "border-transparent"
                  }`}
                >
                  <Image
                    src={image}
                    alt=""
                    fill
                    sizes="200px"
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
            </div>

            <div className="order-3 grid gap-5 min-[901px]:col-start-1 min-[901px]:row-start-2">
            <section className="grid gap-5 min-[621px]:grid-cols-2">
              <article className="rounded-[16px] border border-line bg-white p-5">
                <h2 className="text-[15px] font-semibold text-navy">
                  Yang termasuk
                </h2>
                <ul className="mt-4 grid gap-3">
                  {item.inclusions.map((inclusion) => (
                    <li
                      className="flex items-start gap-2.5 text-[11px] leading-[1.65] text-muted"
                      key={inclusion}
                    >
                      <span className="grid size-5 shrink-0 place-items-center rounded-full bg-[#edf3ff]">
                        <Check
                          size={12}
                          className="text-electric"
                          aria-hidden="true"
                        />
                      </span>
                      {inclusion}
                    </li>
                  ))}
                </ul>
              </article>
              <article className="rounded-[16px] border border-line bg-white p-5">
                <h2 className="text-[15px] font-semibold text-navy">
                  Spesifikasi
                </h2>
                <ul className="mt-4 grid gap-3">
                  {item.specifications.map((specification) => (
                    <li
                      className="flex items-start gap-2.5 text-[11px] leading-[1.65] text-muted"
                      key={specification}
                    >
                      <CalendarDays
                        size={15}
                        className="mt-0.5 shrink-0 text-electric"
                        aria-hidden="true"
                      />
                      {specification}
                    </li>
                  ))}
                </ul>
              </article>
            </section>

            <section
              aria-labelledby="package-description-heading"
              className="rounded-[16px] border border-line bg-white p-5 min-[621px]:p-6"
            >
              <h2
                id="package-description-heading"
                className="text-[15px] font-semibold text-navy"
              >
                Deskripsi paket
              </h2>
              <p className="mt-3 whitespace-pre-line break-words text-[12px] leading-[1.8] text-muted">
                {item.description}
              </p>
            </section>

            <section className="mt-5 rounded-[16px] border border-line bg-white p-5">
              <h2 className="text-[15px] font-semibold text-navy">
                Penyedia layanan
              </h2>
              <div className="mt-4 flex items-start gap-4">
                <span className="grid size-12 shrink-0 place-items-center rounded-[12px] bg-navy text-sm font-bold text-white">
                  {item.vendorInitials}
                </span>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-[13px] font-semibold text-navy">
                      {item.vendorUsername ? (
                        <Link
                          href={`/vendors/${encodeURIComponent(item.vendorUsername)}`}
                          className="transition-colors hover:text-electric hover:underline"
                        >
                          {item.vendor}
                        </Link>
                      ) : (
                        item.vendor
                      )}
                    </h3>
                    <ShieldCheck
                      size={15}
                      className="text-electric"
                      aria-label={item.vendorVerified ? "Vendor terverifikasi" : "Status demonstrasi"}
                    />
                  </div>
                  {item.vendorDescription && (
                    <p className="mt-1 text-[11px] leading-[1.7] text-muted">
                      {item.vendorDescription}
                    </p>
                  )}
                  <p className="mt-2 text-[10px] text-muted">
                    {item.vendorVerified
                      ? "Vendor telah melalui proses verifikasi EOHub."
                      : "Status verifikasi pada data ini hanya demonstrasi."}
                  </p>
                </div>
              </div>
            </section>

            <section
              id="ulasan"
              aria-labelledby="package-reviews-heading"
              className="mt-5 scroll-mt-24 rounded-[16px] border border-line bg-white p-5 min-[621px]:p-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2
                    id="package-reviews-heading"
                    className="text-[15px] font-semibold text-navy"
                  >
                    Rating & ulasan
                  </h2>
                  <p className="mt-1 text-[10px] text-muted">
                    {item.isDemo
                      ? "Contoh simulasi untuk pratinjau tampilan; bukan ulasan transaksi nyata."
                      : "Pengalaman pembeli terhadap paket acara ini."}
                  </p>
                </div>
              </div>

              <div className="mt-5 grid gap-5 min-[621px]:grid-cols-[minmax(150px,0.65fr)_minmax(0,1.35fr)]">
                <div className="flex flex-col items-start justify-center rounded-[12px] bg-canvas p-4 min-[621px]:p-5">
                  {displayReviews.length > 0 ? (
                    <>
                      <p className="text-[32px] font-bold leading-none tracking-[-.04em] text-navy">
                        {averageRating.toFixed(1)}
                        <span className="ml-1 text-[12px] font-medium tracking-normal text-muted">
                          / 5
                        </span>
                      </p>
                      <div className="mt-3">
                        <RatingStars rating={averageRating} size={17} />
                      </div>
                      <p className="mt-2 text-[10px] text-muted">
                        {(item.isDemo ? displayReviews.length : item.reviewCount).toLocaleString("id-ID")} {item.isDemo ? "ulasan simulasi" : "ulasan"}
                      </p>
                      <div className="mt-4 w-full space-y-1.5" aria-label="Distribusi rating">
                        {ratingDistribution.map(({ rating, count }) => (
                          <div key={rating} className="flex items-center gap-2 text-[9px] text-muted">
                            <span className="w-3 text-right">{rating}</span>
                            <Star size={10} fill="currentColor" className="text-[#e7ac35]" aria-hidden="true" />
                            <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#e6eaf0]">
                              <span
                                className="block h-full rounded-full bg-[#e7ac35]"
                                style={{
                                  width: `${(count / displayReviews.length) * 100}%`,
                                }}
                              />
                            </span>
                            <span className="w-4 text-right">{count}</span>
                          </div>
                        ))}
                      </div>
                    </>
                  ) : (
                    <>
                      <p className="text-[14px] font-semibold text-navy">
                        Belum ada rating
                      </p>
                      <p className="mt-2 text-[10px] leading-relaxed text-muted">
                        Ulasan pembelian akan tampil setelah tersedia dan
                        dipublikasikan untuk paket ini.
                      </p>
                    </>
                  )}
                </div>

                <div className="grid content-start gap-3">
                  {visibleReviews.length > 0 ? (
                    <>
                      <div className="flex flex-wrap gap-2" aria-label="Urutkan ulasan">
                        {(
                          [
                            ["all", "Semua"],
                            ["highest", "Rating tertinggi"],
                            ["lowest", "Rating terendah"],
                            ["latest", "Terbaru"],
                          ] as const
                        ).map(([value, label]) => (
                          <button
                            key={value}
                            type="button"
                            aria-pressed={reviewFilter === value}
                            onClick={() => setReviewFilter(value)}
                            className={`min-h-7 rounded-full px-2.5 text-[9px] font-medium ${
                              reviewFilter === value
                                ? "bg-navy text-white"
                                : "border border-line text-muted hover:text-navy"
                            }`}
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                      {visibleReviews.map((review) => (
                        <article
                          className="rounded-[12px] border border-[#e5e9ef] p-4"
                          key={`${review.createdAt ?? review.date}-${review.name}`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <strong className="text-[11px] text-navy">
                                {review.name}
                              </strong>
                              <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[8px] font-medium ${
                                item.isDemo
                                  ? "bg-[#fff4df] text-[#855600]"
                                  : "bg-[#edf7f0] text-[#36734a]"
                              }`}>
                                {item.isDemo ? "Contoh simulasi" : (
                                  <>
                                    <ShieldCheck size={10} aria-hidden="true" />
                                    Pembelian terverifikasi
                                  </>
                                )}
                              </span>
                            </div>
                            <span className="text-[9px] text-muted">
                              {review.date}
                            </span>
                          </div>
                          <div className="mt-2 flex items-center gap-2">
                            <RatingStars rating={review.rating} size={12} />
                            <span className="ml-1 text-[9px] font-semibold text-navy">
                              {review.rating.toFixed(1)}
                            </span>
                          </div>
                          <p className="mt-2 text-[11px] leading-[1.7] text-muted">
                            {review.comment}
                          </p>
                          {review.vendorReply && (
                            <div className="mt-3 rounded-[9px] bg-canvas px-3 py-2.5">
                              <p className="text-[9px] font-semibold text-navy">
                                Balasan vendor
                              </p>
                              <p className="mt-1 whitespace-pre-wrap text-[10px] leading-[1.65] text-muted">
                                {review.vendorReply}
                              </p>
                            </div>
                          )}
                        </article>
                      ))}
                    </>
                  ) : (
                    <p className="rounded-[12px] border border-dashed border-[#cbd3df] px-4 py-6 text-center text-[11px] text-muted">
                      Belum ada ulasan untuk paket ini.
                    </p>
                  )}
                </div>
              </div>
            </section>
            </div>
          </div>

          <aside className="order-2 h-fit min-[901px]:sticky min-[901px]:top-24 min-[901px]:col-start-2 min-[901px]:row-span-2 min-[901px]:row-start-1">
            <div className="rounded-[16px] border border-line bg-white p-5 shadow-[0_12px_30px_rgb(0_10_36_/_7%)]">
              <section className="mb-5 border-b border-line pb-5">
                <p className="text-[10px] font-semibold uppercase tracking-[.12em] text-electric">
                  {item.category}
                </p>
                <h1 className="mt-2 text-[24px] font-bold leading-[1.2] tracking-[-.04em] text-navy min-[621px]:text-[28px]">
                  {item.name}
                </h1>
                <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-[10px] text-muted">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin size={13} aria-hidden="true" />
                    {item.location}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Users size={13} aria-hidden="true" />
                    {item.guestCapacityLabel ?? `${item.guests.min}-${item.guests.max} tamu`}
                  </span>
                  <a
                    href="#ulasan"
                    className="inline-flex items-center gap-1.5 transition-colors hover:text-electric"
                  >
                    <Star
                      size={13}
                      fill={averageRating > 0 ? "#f8bd45" : "none"}
                      className={averageRating > 0 ? "text-gold" : ""}
                      aria-hidden="true"
                    />
                    {averageRating > 0
                      ? `${averageRating.toFixed(1)} · ${item.isDemo ? displayReviews.length : item.reviewCount} ${item.isDemo ? "ulasan simulasi" : "ulasan"}`
                      : "Belum ada rating"}
                  </a>
                </div>
              </section>
              {(authError || storageError) && (
                <p role="alert" className="mb-4 rounded-[7px] bg-[#fff3f1] px-3 py-2 text-[10px] text-[#8b3030]">
                  {authError || storageError}
                </p>
              )}
              <p className="text-[9px] font-semibold uppercase tracking-[.12em] text-muted">
                Estimasi mulai dari
              </p>
              <p className="mt-2 text-[24px] font-bold tracking-[-.04em] text-navy">
                {formatPrice(item.price)}
              </p>
              <p className="mt-2 text-[10px] leading-relaxed text-muted">
                {item.vendorVerified
                  ? "Harga sesuai informasi paket dari vendor. Ketersediaan dan rincian akhir perlu dikonfirmasi sebelum pemesanan."
                  : "Harga demonstrasi. Ketersediaan dan rincian harga dapat berubah setelah dikonfirmasi oleh penyedia."}
              </p>
              {item.vendorVerified ? (
                <Link
                  href={`/packages/${item.slug}/booking`}
                  className="mt-5 inline-flex h-12 w-full items-center justify-center rounded-[10px] bg-navy text-[12px] font-semibold text-white transition hover:bg-electric"
                >
                  Ajukan ke vendor
                </Link>
              ) : (
                <p className="mt-5 rounded-[10px] bg-canvas px-4 py-3 text-center text-[10px] font-semibold text-muted">
                  Paket demo tidak dapat dipesan
                </p>
              )}
              <div
                className={`mt-3 grid gap-2 ${userId ? "grid-cols-2" : "grid-cols-1"}`}
              >
                {userId && (
                  <button
                    type="button"
                    aria-pressed={isFavorite}
                    onClick={() => toggle("favorites", savedPackage)}
                    className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-[8px] border border-line px-2 text-[10px] font-semibold text-navy transition-colors hover:border-electric hover:text-electric"
                  >
                    <Heart
                      size={14}
                      fill={isFavorite ? "currentColor" : "none"}
                      aria-hidden="true"
                    />
                    {isFavorite ? "Tersimpan di Favorit" : "Simpan ke Favorit"}
                  </button>
                )}
                  <Link
                    href="/packages"
                    className="inline-flex min-h-10 items-center justify-center rounded-[8px] border border-line px-2 text-[10px] font-semibold text-navy transition-colors hover:border-navy"
                  >
                    Kembali ke paket
                  </Link>
              </div>
              <Link
                href={`/packages/${item.slug}/customize`}
                className="mt-3 inline-flex h-11 w-full items-center justify-center rounded-[10px] border border-electric text-[11px] font-semibold text-electric"
              >
                Sesuaikan paket
              </Link>
            </div>
          </aside>
        </div>

        {fallbackRelated.length > 0 && (
          <section className="mt-10">
            <h2 className="text-[22px] font-bold tracking-[-.03em] text-navy">
              Paket terkait
            </h2>
            <div className="mt-5 grid gap-4 min-[621px]:grid-cols-2 min-[901px]:grid-cols-3">
              {fallbackRelated.map((relatedPackage) => (
                <Link
                  href={`/packages/${relatedPackage.slug}`}
                  key={relatedPackage.slug}
                  className="overflow-hidden rounded-[14px] border border-line bg-white"
                >
                  <div className="relative h-[150px]">
                    <Image
                      src={relatedPackage.images[0]}
                      alt={relatedPackage.name}
                      fill
                      sizes="(max-width: 620px) 100vw, 33vw"
                      className="object-cover"
                    />
                  </div>
                  <div className="p-4">
                    <h3 className="text-[13px] font-semibold text-navy">
                      {relatedPackage.name}
                    </h3>
                    <p className="mt-2 text-[11px] font-bold text-electric">
                      {formatPrice(relatedPackage.price)}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </Container>
    </main>
  );
}
