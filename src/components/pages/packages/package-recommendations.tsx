"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import {
  CalendarDays,
  Check,
  ChevronDown,
  Heart,
  MapPin,
  Pencil,
  Users,
  X,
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
  selected,
  onSelect,
  onDetails,
}: {
  eventPackage: RecommendedPackage;
  selected: boolean;
  onSelect: () => void;
  onDetails: () => void;
}) {
  return (
    <article
      className={`flex min-w-0 flex-col overflow-hidden rounded-[16px] bg-white shadow-[0_8px_24px_rgb(0_10_36_/_7%)] transition ${eventPackage.featured ? "border border-electric shadow-[0_12px_28px_rgb(0_81_213_/_12%)]" : "border border-line"} ${selected ? "ring-2 ring-electric ring-offset-2" : ""}`}
    >
      <div className="relative h-[170px] overflow-hidden bg-[#e6e8ea] min-[621px]:h-[155px] min-[901px]:h-[180px]">
        <Image
          src={eventPackage.image}
          alt={eventPackage.imageAlt}
          fill
          loading={eventPackage.id === "saver" ? "eager" : "lazy"}
          sizes="(max-width: 620px) 100vw, (max-width: 900px) 33vw, 33vw"
          className="object-cover"
        />
        <span
          className={`absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1.5 text-[9px] font-semibold tracking-wide text-navy ${eventPackage.featured ? "left-0 right-0 top-0 rounded-none bg-electric text-center text-white" : ""}`}
        >
          {eventPackage.badge}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-4 min-[621px]:p-5">
        <h2 className="text-[16px] font-semibold text-navy">
          {eventPackage.title}
        </h2>
        {eventPackage.priceNote && (
          <p
            className={`mt-2 w-fit rounded-sm px-2 py-1 text-[9px] ${eventPackage.featured ? "bg-[#eaf0ff] text-electric" : eventPackage.id === "premium" ? "bg-[#fff0ef] text-[#b84040]" : "bg-[#fff4dd] text-[#895700]"}`}
          >
            {eventPackage.priceNote}
          </p>
        )}
        <p className="mb-1 mt-4 text-[9px] font-semibold uppercase tracking-[.12em] text-muted">
          Total Investasi
        </p>
        <p
          className={`mb-4 text-[27px] font-semibold tracking-[-.04em] ${eventPackage.featured ? "text-electric" : "text-navy"}`}
        >
          {eventPackage.price}
        </p>
        <ul className="mb-6 grid gap-2.5 text-[11px] leading-relaxed text-[#5d6571]">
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
            className={`min-h-[42px] rounded-[9px] px-4 text-[11px] font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric ${eventPackage.featured ? "bg-electric text-white hover:bg-[#0047bd]" : "bg-navy text-white hover:bg-[#111e3a]"}`}
            type="button"
            aria-pressed={selected}
            onClick={onSelect}
          >
            {selected ? "Paket Dipilih" : "Pilih Paket"}
          </button>
          <button
            className={`min-h-[40px] rounded-[9px] border px-4 text-[11px] font-semibold transition ${eventPackage.featured ? "border-electric text-electric hover:bg-[#f4f7ff]" : "border-line text-navy hover:border-navy"}`}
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
  const [details, setDetails] = useState(initialDetails);
  const [draftDetails, setDraftDetails] = useState(initialDetails);
  const [editOpen, setEditOpen] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState<string | null>(null);
  const [highlightedPackage, setHighlightedPackage] = useState("recommended");

  function showPackageDetails(id: string) {
    setHighlightedPackage(id);
    const slugById: Record<string, string> = {
      saver: "wedding-essential-jogja",
      recommended: "modern-minimal-wedding",
      premium: "grand-ballroom-premium",
    };
    router.push(`/packages/${slugById[id] ?? "modern-minimal-wedding"}`);
  }

  function saveDetails(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setDetails(draftDetails);
    setEditOpen(false);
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
            className="mt-7 grid gap-4 rounded-[14px] border border-line bg-white p-4 shadow-[0_6px_20px_rgb(0_10_36_/_6%)] min-[621px]:grid-cols-[repeat(5,minmax(0,1fr))_auto] min-[621px]:items-center min-[621px]:gap-3 min-[621px]:p-4"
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
              onClick={() => {
                setDraftDetails(details);
                setEditOpen(true);
              }}
            >
              <Pencil size={14} aria-hidden="true" />
              Ubah Detail
            </button>
          </section>

          <p className="mt-6 flex items-start gap-3 rounded-[10px] border-l-2 border-gold bg-[#f0f2f5] px-4 py-3 text-[10px] leading-relaxed text-muted">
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
          <div className="grid items-stretch gap-4 min-[621px]:grid-cols-3 min-[901px]:gap-5">
            {recommendedPackages.map((eventPackage) => (
              <PackageCard
                eventPackage={eventPackage}
                key={eventPackage.id}
                selected={selectedPackage === eventPackage.id}
                onSelect={() => setSelectedPackage(eventPackage.id)}
                onDetails={() => showPackageDetails(eventPackage.id)}
              />
            ))}
          </div>
          {selectedPackage && (
            <p className="mt-4 rounded-[10px] bg-[#eaf0ff] px-4 py-3 text-xs text-navy" role="status">
              Paket pilihan Anda tersimpan sementara di halaman ini. Belum ada
              pemesanan atau pembayaran yang dilakukan.
            </p>
          )}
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
              <ActionLink href="/inspirations" variant="glass">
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

      {editOpen && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-navy/60 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setEditOpen(false);
          }}
        >
          <section
            className="relative w-full max-w-[520px] rounded-[18px] bg-white p-5 shadow-2xl min-[621px]:p-7"
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-event-title"
          >
            <button
              className="absolute right-4 top-4 grid size-9 place-items-center rounded-full text-muted transition hover:bg-canvas hover:text-navy"
              type="button"
              aria-label="Tutup ubah detail"
              onClick={() => setEditOpen(false)}
            >
              <X size={18} aria-hidden="true" />
            </button>
            <h2
              className="pr-10 text-xl font-semibold text-navy"
              id="edit-event-title"
            >
              Ubah Detail Acara
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-muted">
              Perbarui informasi acara pada ringkasan di halaman ini.
            </p>
            <form className="mt-5 grid gap-4" onSubmit={saveDetails}>
              <label className="grid gap-1.5 text-[11px] font-medium text-muted">
                Jenis acara
                <select
                  className="h-10 rounded-[9px] border border-line bg-white px-3 text-xs text-navy outline-none focus:border-electric focus:ring-2 focus:ring-electric/15"
                  value={draftDetails.event}
                  onChange={(event) =>
                    setDraftDetails((current) => ({
                      ...current,
                      event: event.target.value,
                    }))
                  }
                >
                  <option>Wedding</option>
                  <option>Corporate</option>
                  <option>Seminar</option>
                  <option>Exhibition</option>
                </select>
              </label>
              <label className="grid gap-1.5 text-[11px] font-medium text-muted">
                Lokasi
                <input
                  className="h-10 rounded-[9px] border border-line px-3 text-xs text-navy outline-none focus:border-electric focus:ring-2 focus:ring-electric/15"
                  required
                  value={draftDetails.location}
                  onChange={(event) =>
                    setDraftDetails((current) => ({
                      ...current,
                      location: event.target.value,
                    }))
                  }
                />
              </label>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="grid gap-1.5 text-[11px] font-medium text-muted">
                  Tanggal
                  <input
                    className="h-10 rounded-[9px] border border-line px-3 text-xs text-navy outline-none focus:border-electric focus:ring-2 focus:ring-electric/15"
                    type="date"
                    required
                    value={draftDetails.date}
                    onChange={(event) =>
                      setDraftDetails((current) => ({
                        ...current,
                        date: event.target.value,
                      }))
                    }
                  />
                </label>
                <label className="grid gap-1.5 text-[11px] font-medium text-muted">
                  Jumlah tamu
                  <input
                    className="h-10 rounded-[9px] border border-line px-3 text-xs text-navy outline-none focus:border-electric focus:ring-2 focus:ring-electric/15"
                    type="number"
                    min="1"
                    required
                    value={draftDetails.guests}
                    onChange={(event) =>
                      setDraftDetails((current) => ({
                        ...current,
                        guests: event.target.value,
                      }))
                    }
                  />
                </label>
              </div>
              <label className="grid gap-1.5 text-[11px] font-medium text-muted">
                Anggaran (Rupiah)
                <input
                  className="h-10 rounded-[9px] border border-line px-3 text-xs text-navy outline-none focus:border-electric focus:ring-2 focus:ring-electric/15"
                  type="number"
                  min="1"
                  required
                  value={draftDetails.budget}
                  onChange={(event) =>
                    setDraftDetails((current) => ({
                      ...current,
                      budget: event.target.value,
                    }))
                  }
                />
              </label>
              <button
                className="mt-1 min-h-11 rounded-[9px] bg-electric px-4 text-xs font-semibold text-white transition hover:bg-[#0047bd]"
                type="submit"
              >
                Simpan Perubahan
              </button>
            </form>
          </section>
        </div>
      )}
    </>
  );
}
