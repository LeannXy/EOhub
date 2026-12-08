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
  ShieldCheck,
} from "lucide-react";
import { useState } from "react";
import { Container } from "../../site/ui";
import { catalogPackages, type CatalogPackage } from "./catalog-data";

function formatPrice(price: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(price);
}

export default function PackageDetail({
  item,
  relatedPackages,
}: {
  item: CatalogPackage;
  relatedPackages?: CatalogPackage[];
}) {
  const [activeImage, setActiveImage] = useState(0);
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

        <div className="grid gap-7 min-[901px]:grid-cols-[1.55fr_.75fr]">
          <div>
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

            <article className="mt-7 rounded-[16px] border border-line bg-white p-5 min-[621px]:p-7">
              <p className="text-[10px] font-semibold uppercase tracking-[.12em] text-electric">
                {item.category}
              </p>
              <h1 className="mt-2 text-[28px] font-bold leading-[1.15] tracking-[-.04em] text-navy min-[621px]:text-[36px]">
                {item.name}
              </h1>
              <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-[11px] text-muted">
                <span className="flex items-center gap-1.5">
                  <MapPin size={14} aria-hidden="true" />
                  {item.location}
                </span>
                <span className="flex items-center gap-1.5">
                  <Users size={14} aria-hidden="true" />
                  {item.guestCapacityLabel ?? `${item.guests.min}-${item.guests.max} tamu`}
                </span>
                {item.rating > 0 && (
                  <span className="flex items-center gap-1.5">
                    <Star
                      size={14}
                      fill="#f8bd45"
                      className="text-gold"
                      aria-hidden="true"
                    />
                    {item.rating.toFixed(1)} demonstrasi · {item.reviewCount} ulasan
                  </span>
                )}
              </div>
              <p className="mt-5 text-[13px] leading-[1.8] text-muted">
                {item.description}
              </p>
            </article>

            <section className="mt-5 grid gap-5 min-[621px]:grid-cols-2">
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

            {item.reviews.length > 0 && <section className="mt-5 rounded-[16px] border border-line bg-white p-5">
              <div className="flex items-center justify-between">
                <h2 className="text-[15px] font-semibold text-navy">
                  Ulasan paket
                </h2>
                <span className="text-[9px] text-muted">Data demonstrasi</span>
              </div>
              <div className="mt-4 grid gap-3">
                {item.reviews.map((review) => (
                  <article
                    className="rounded-[12px] bg-canvas p-4"
                    key={`${review.name}-${review.date}`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <strong className="text-[11px] text-navy">
                        {review.name}
                      </strong>
                      <span className="text-[9px] text-muted">{review.date}</span>
                    </div>
                    <p className="mt-2 text-[11px] leading-[1.7] text-muted">
                      {review.comment}
                    </p>
                  </article>
                ))}
              </div>
            </section>}
          </div>

          <aside className="h-fit lg:sticky lg:top-24">
            <div className="rounded-[16px] border border-line bg-white p-5 shadow-[0_12px_30px_rgb(0_10_36_/_7%)]">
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
              <Link
                href={`/packages/${item.slug}/customize`}
                className="mt-3 inline-flex h-11 w-full items-center justify-center rounded-[10px] border border-electric text-[11px] font-semibold text-electric"
              >
                Sesuaikan paket
              </Link>
              <Link
                href="/packages"
                className="mt-3 inline-flex h-11 w-full items-center justify-center rounded-[10px] border border-line text-[11px] font-semibold text-navy"
              >
                Kembali ke katalog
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
