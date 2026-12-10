"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  CalendarDays,
  Check,
  ChevronDown,
  Heart,
  MapPin,
  Pencil,
  Users,
} from "lucide-react";
import { ActionLink, Container } from "../../site/ui";
import {
  comparisonRows,
  recommendedPackages,
  type RecommendedPackage,
} from "./package-data";

type EventDetails = {
  event: string;
  location: string;
  date: string;
  guests: string;
  budget: string;
};

const initialDetails: EventDetails = {
  event: "Wedding",
  location: "Yogyakarta",
  date: "2026-12-20",
  guests: "500",
  budget: "100000000",
};

const slugById: Record<string, string> = {
  saver: "wedding-essential-jogja",
  recommended: "modern-minimal-wedding",
  premium: "grand-ballroom-premium",
};

function formatCurrency(value: string) {
  return `Rp${Number(value || 0).toLocaleString("id-ID")}`;
}

function formatDate(value: string) {
  if (!value) return "Pilih tanggal";
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(`${value}T00:00:00`));
}

function PackageCard({
  eventPackage,
  onSelect,
  onDetails,
}: {
  eventPackage: RecommendedPackage;
  onSelect: () => void;
  onDetails: () => void;
}) {
  return (
    <article
      className={`relative flex min-w-0 flex-col overflow-hidden rounded-[20px] bg-white shadow-[0_12px_32px_rgb(0_10_36_/_8%)] transition-[border-color,box-shadow,transform] duration-300 hover:-translate-y-1 hover:shadow-[0_20px_42px_rgb(0_10_36_/_13%)] min-[901px]:rounded-[24px] ${eventPackage.featured ? "z-10 border-2 border-electric shadow-[0_20px_44px_rgb(0_81_213_/_16%)] min-[901px]:scale-[1.04] min-[901px]:shadow-[0_26px_56px_rgb(0_81_213_/_20%)]" : "border border-line"}`}
    >
      {eventPackage.featured && (
        <div className="bg-electric px-3 py-2 text-center text-[9px] font-bold uppercase tracking-[.14em] text-white min-[621px]:text-[10px]">
          {eventPackage.badge}
        </div>
      )}
      <div className="relative h-[190px] overflow-hidden bg-[#e6e8ea] min-[621px]:h-[170px] min-[901px]:h-[200px]">
        <Image
          src={eventPackage.image}
          alt={eventPackage.imageAlt}
          fill
          loading={eventPackage.id === "saver" ? "eager" : "lazy"}
          sizes="(max-width: 620px) 100vw, (max-width: 900px) 33vw, 33vw"
          className="object-cover"
        />
        {!eventPackage.featured && (
          <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1.5 text-[9px] font-semibold tracking-wide text-navy">
            {eventPackage.badge}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-5 min-[621px]:p-5 min-[901px]:p-6">
        <h2 className="text-[16px] font-semibold tracking-[-.02em] text-navy min-[901px]:text-[18px]">
          {eventPackage.title}
        </h2>
        {eventPackage.priceNote && (
          <p
            className={`mt-2 w-fit rounded px-2.5 py-1.5 text-[9px] leading-[1.5] ${eventPackage.featured ? "bg-[#eaf0ff] text-electric" : eventPackage.id === "premium" ? "bg-[#fff0ef] text-[#b84040]" : "bg-[#fff4dd] text-[#895700]"}`}
          >
            {eventPackage.priceNote}
          </p>
        )}
        <p className="mb-1 mt-4 text-[9px] font-semibold uppercase tracking-[.12em] text-muted">
          Total Investasi
        </p>
        <p
          className={`mb-4 text-[29px] font-semibold tracking-[-.04em] min-[901px]:text-[32px] ${eventPackage.featured ? "text-electric" : "text-navy"}`}
        >
          {eventPackage.price}
        </p>
        <ul className="mb-7 grid gap-3 text-[11px] leading-[1.65] text-[#5d6571] min-[901px]:gap-3.5 min-[901px]:text-[12px]">
          {eventPackage.features.map((feature) => (
            <li className="flex items-start gap-2" key={feature}>
              <Check
                size={14}
                className="mt-0.5 shrink-0 text-electric"
                aria-hidden="true"
              />
              {feature}
            </li>
          ))}
        </ul>
        <div className="mt-auto grid gap-2">
          <button
            className={`min-h-[44px] rounded-[10px] px-4 text-[11px] font-semibold shadow-sm transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric ${eventPackage.featured ? "bg-electric text-white shadow-[0_8px_20px_rgb(0_81_213_/_20%)] hover:bg-[#0047bd]" : "bg-navy text-white hover:bg-[#111e3a]"}`}
            type="button"
            onClick={onSelect}
          >
            Pilih Paket
          </button>
          <button
            className={`min-h-[42px] rounded-[10px] border px-4 text-[11px] font-semibold transition ${eventPackage.featured ? "border-electric text-electric hover:bg-[#f4f7ff]" : "border-line text-navy hover:border-navy"}`}
            type="button"
            onClick={onDetails}
          >
            Lihat Detail
          </button>
        </div>
      </div>
    </article>
  );
}

export default function PackageRecommendations({
  conceptTitle,
}: {
  conceptTitle?: string;
}) {
  const router = useRouter();
  const details = initialDetails;
  const [highlightedPackage, setHighlightedPackage] = useState("recommended");

  function openBooking(id: string) {
    router.push(`/packages/${slugById[id] ?? slugById.recommended}/booking`);
  }

  function showPackageDetails(id: string) {
    setHighlightedPackage(id);
    router.push(`/packages/${slugById[id] ?? "modern-minimal-wedding"}`);
  }

  return (
    <>
      <section className="bg-canvas pb-12 pt-9 min-[621px]:pb-16 min-[621px]:pt-12">
        <Container>
          <h1 className="text-[clamp(30px,5vw,48px)] font-bold leading-[1.14] tracking-[-.05em] text-navy">
            Rekomendasi Paket untuk Acara Anda
          </h1>
          <p className="mt-3 max-w-[650px] text-sm leading-relaxed text-muted">
            Kami menemukan tiga alternatif paket berdasarkan kebutuhan dan
            anggaran Anda.
          </p>
          {conceptTitle && (
            <p className="mt-3 inline-flex rounded-full bg-[#eaf0ff] px-3 py-1.5 text-[10px] font-semibold text-electric">
              Konsep pilihan: {conceptTitle}
            </p>
          )}

          <section
            className="mt-7 grid gap-4 rounded-[16px] border border-line/80 bg-white p-4 shadow-[0_10px_28px_rgb(0_10_36_/_8%)] min-[621px]:grid-cols-[repeat(5,minmax(0,1fr))_auto] min-[621px]:items-center min-[621px]:gap-3 min-[621px]:p-5 min-[901px]:rounded-[18px]"
            aria-label="Detail acara"
          >
            <div className="flex items-center gap-2 border-b border-line pb-3 min-[621px]:border-b-0 min-[621px]:border-r min-[621px]:pb-0">
              <Heart size={16} className="text-electric" aria-hidden="true" />
              <span>
                <small className="block text-[8px] font-semibold uppercase tracking-wider text-muted">
                  Acara
                </small>
                <strong className="mt-1 block text-[11px] text-navy">
                  {details.event}
                </strong>
              </span>
            </div>
            <div className="flex items-center gap-2 border-b border-line pb-3 min-[621px]:border-b-0 min-[621px]:border-r min-[621px]:pb-0">
              <MapPin size={16} className="text-electric" aria-hidden="true" />
              <span>
                <small className="block text-[8px] font-semibold uppercase tracking-wider text-muted">
                  Lokasi
                </small>
                <strong className="mt-1 block text-[11px] text-navy">
                  {details.location}
                </strong>
              </span>
            </div>
            <div className="flex items-center gap-2 border-b border-line pb-3 min-[621px]:border-b-0 min-[621px]:border-r min-[621px]:pb-0">
              <CalendarDays
                size={16}
                className="text-electric"
                aria-hidden="true"
              />
              <span>
                <small className="block text-[8px] font-semibold uppercase tracking-wider text-muted">
                  Tanggal
                </small>
                <strong className="mt-1 block text-[11px] text-navy">
                  {formatDate(details.date)}
                </strong>
              </span>
            </div>
            <div className="flex items-center gap-2 border-b border-line pb-3 min-[621px]:border-b-0 min-[621px]:border-r min-[621px]:pb-0">
              <Users size={16} className="text-electric" aria-hidden="true" />
              <span>
                <small className="block text-[8px] font-semibold uppercase tracking-wider text-muted">
                  Tamu
                </small>
                <strong className="mt-1 block text-[11px] text-navy">
                  {Number(details.guests).toLocaleString("id-ID")} Orang
                </strong>
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span>
                <small className="block text-[8px] font-semibold uppercase tracking-wider text-muted">
                  Anggaran
                </small>
                <strong className="mt-1 block text-[11px] text-navy">
                  {formatCurrency(details.budget)}
                </strong>
              </span>
            </div>
            <button
              className="inline-flex min-h-10 items-center justify-center gap-2 rounded-[8px] px-3 text-[11px] font-semibold text-electric transition hover:bg-[#f1f5ff]"
              type="button"
              onClick={() => openBooking("recommended")}
            >
              <Pencil size={14} aria-hidden="true" />
              Ubah Detail
            </button>
          </section>

          <p className="mt-6 flex items-start gap-3 rounded-[12px] border-l-2 border-gold bg-[#f0f2f5] px-4 py-3.5 text-[10px] leading-[1.7] text-muted shadow-[0_4px_14px_rgb(0_10_36_/_3%)]">
            <span className="font-bold text-[#9b6700]" aria-hidden="true">
              i
            </span>
            Estimasi harga dan ketersediaan vendor dapat berubah sewaktu-waktu.
            Rekomendasi ini referensi awal dan bukan penawaran final; perubahan
            detail hanya memperbarui ringkasan pada halaman ini.
          </p>
        </Container>
      </section>

      <section className="bg-canvas pb-12 min-[621px]:pb-16">
        <Container>
          <div className="grid items-stretch gap-5 pt-2 min-[621px]:grid-cols-3 min-[901px]:gap-7 min-[901px]:pt-3">
            {recommendedPackages.map((eventPackage) => (
              <PackageCard
                eventPackage={eventPackage}
                key={eventPackage.id}
                onSelect={() => openBooking(eventPackage.id)}
                onDetails={() => showPackageDetails(eventPackage.id)}
              />
            ))}
          </div>
        </Container>
      </section>

      <section className="bg-canvas pb-12 min-[621px]:pb-16" id="package-comparison">
        <Container>
          <h2 className="mb-6 text-center text-[22px] font-semibold tracking-[-.03em] text-navy">
            Perbandingan Detail Paket
          </h2>
          <div className="overflow-x-auto rounded-[14px] border border-line bg-white">
            <table className="w-full min-w-[690px] border-collapse text-left text-[11px]">
              <thead className="bg-navy text-white">
                <tr>
                  <th className="px-4 py-4 font-semibold min-[621px]:px-5">
                    Fitur Utama
                  </th>
                  {recommendedPackages.map((eventPackage) => (
                    <th
                      className={`px-4 py-4 text-center text-[9px] font-semibold min-[621px]:px-5 ${highlightedPackage === eventPackage.id ? "bg-electric" : ""}`}
                      key={eventPackage.id}
                    >
                      {eventPackage.title}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {comparisonRows.map((row) => (
                  <tr className="border-t border-[#edf0f3]" key={row.feature}>
                    <th className="px-4 py-4 font-semibold text-navy min-[621px]:px-5">
                      {row.feature}
                    </th>
                    {recommendedPackages.map((eventPackage) => {
                      const value = row[eventPackage.id];
                      return (
                        <td
                          className={`px-4 py-4 text-center text-muted min-[621px]:px-5 ${highlightedPackage === eventPackage.id ? "bg-[#f3f6ff] text-electric" : ""}`}
                          key={eventPackage.id}
                        >
                          {value}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Container>
      </section>

      <section className="bg-canvas pb-[72px] pt-3 min-[621px]:pb-[92px]">
        <Container>
          <div className="rounded-[22px] border border-navy bg-[#142344] px-5 py-10 text-center text-white min-[621px]:rounded-[28px] min-[621px]:py-12">
            <h2 className="text-[23px] font-semibold">
              Belum menemukan yang cocok?
            </h2>
            <p className="mx-auto mt-3 max-w-[560px] text-xs leading-relaxed text-[#c5cee0]">
              Gunakan ringkasan kebutuhan dan kustomisasi paket untuk menyesuaikan
              komponen sesuai acara Anda.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <ActionLink href="/planner" variant="blue">
                Ubah Kebutuhan Acara
              </ActionLink>
              <ActionLink href="/inspirasi" variant="glass">
                Lihat Inspirasi Acara
                <ChevronDown
                  className="ml-2 -rotate-90"
                  size={15}
                  aria-hidden="true"
                />
              </ActionLink>
            </div>
          </div>
        </Container>
      </section>

    </>
  );
}
