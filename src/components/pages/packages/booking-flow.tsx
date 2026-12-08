"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, CalendarDays, Check } from "lucide-react";
import { FormEvent, useState } from "react";
import { Container } from "../../site/ui";
import type { CatalogPackage } from "./catalog-data";

type BookingStep = "details" | "summary" | "confirmation";

export default function BookingFlow({ item }: { item: CatalogPackage }) {
  const [step, setStep] = useState<BookingStep>("details");
  const [eventName, setEventName] = useState("");
  const [eventType, setEventType] = useState(item.category);
  const [date, setDate] = useState("");
  const [location, setLocation] = useState(item.location);
  const [guests, setGuests] = useState(
    String(item.guestCapacityLabel ? Math.min(100, item.guests.max) : item.guests.min),
  );
  const [note, setNote] = useState("");
  const [error, setError] = useState("");

  function submitDetails(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!eventName.trim() || !date || !location.trim()) {
      setError("Lengkapi nama acara, tanggal, dan lokasi.");
      return;
    }
    setError("");
    setStep("summary");
  }

  return (
    <main className="min-h-[calc(100vh-72px)] bg-canvas">
      <Container className="py-6 min-[621px]:py-8">
        <nav
          aria-label="Breadcrumb"
          className="mb-5 flex items-center gap-2 text-[10px] text-muted"
        >
          <Link href="/packages" className="hover:text-electric">
            Paket Acara
          </Link>
          <span>/</span>
          <Link
            href={`/packages/${item.slug}`}
            className="hover:text-electric"
          >
            {item.name}
          </Link>
          <span>/</span>
          <span className="font-semibold text-navy">Pemesanan</span>
        </nav>

        <div className="mb-6 grid grid-cols-3 gap-2 rounded-[12px] border border-line bg-white p-2">
          {[
            { id: "details", label: "Informasi acara" },
            { id: "summary", label: "Ringkasan" },
            { id: "confirmation", label: "Konfirmasi" },
          ].map((itemStep, index) => {
            const active =
              itemStep.id === step ||
              (step === "summary" && itemStep.id === "details") ||
              (step === "confirmation" && index < 3);
            return (
              <div
                key={itemStep.id}
                className={`rounded-[8px] px-2 py-2 text-center text-[9px] font-semibold ${
                  active ? "bg-navy text-white" : "text-muted"
                }`}
              >
                {index + 1}. {itemStep.label}
              </div>
            );
          })}
        </div>

        {step === "details" && (
          <div className="grid gap-6 min-[901px]:grid-cols-[1fr_.7fr]">
            <form
              onSubmit={submitDetails}
              className="rounded-[16px] border border-line bg-white p-5 min-[621px]:p-7"
            >
              <p className="text-[10px] font-bold uppercase tracking-[.12em] text-electric">
                Langkah 1 dari 3
              </p>
              <h1 className="mt-2 text-[26px] font-bold tracking-[-.04em] text-navy">
                Informasi acara awal
              </h1>
              <p className="mt-2 text-[11px] leading-relaxed text-muted">
                Isi informasi singkat untuk membuat ringkasan pemesanan
                frontend.
              </p>

              <div className="mt-6 grid gap-4 min-[621px]:grid-cols-2">
                <label className="grid gap-2 text-[11px] font-semibold text-navy min-[621px]:col-span-2">
                  Nama acara
                  <input
                    value={eventName}
                    onChange={(event) => setEventName(event.target.value)}
                    placeholder="Contoh: Resepsi Pernikahan Rina & Bima"
                    className="h-12 rounded-[10px] border border-[#cfd5df] px-4 text-[12px] font-normal outline-none focus:border-electric focus:ring-2 focus:ring-electric/15"
                  />
                </label>
                <label className="grid gap-2 text-[11px] font-semibold text-navy">
                  Jenis acara
                  <select
                    value={eventType}
                    onChange={(event) => setEventType(event.target.value)}
                    className="h-12 rounded-[10px] border border-[#cfd5df] px-4 text-[12px] font-normal outline-none focus:border-electric"
                  >
                    {!['Wedding', 'Seminar', 'Corporate Gathering', 'Meeting', 'Product Launch', 'Birthday', 'Other'].includes(item.category) && (
                      <option value={item.category}>{item.category} / layanan</option>
                    )}
                    {[
                      "Wedding",
                      "Seminar",
                      "Corporate Gathering",
                      "Meeting",
                      "Product Launch",
                      "Birthday",
                      "Other",
                    ].map((category) => (
                      <option key={category}>{category}</option>
                    ))}
                  </select>
                </label>
                <label className="grid gap-2 text-[11px] font-semibold text-navy">
                  Tanggal acara
                  <input
                    type="date"
                    value={date}
                    onChange={(event) => setDate(event.target.value)}
                    className="h-12 rounded-[10px] border border-[#cfd5df] px-4 text-[12px] font-normal outline-none focus:border-electric"
                  />
                </label>
                <label className="grid gap-2 text-[11px] font-semibold text-navy">
                  Lokasi
                  <input
                    value={location}
                    onChange={(event) => setLocation(event.target.value)}
                    placeholder="Kota atau alamat venue"
                    className="h-12 rounded-[10px] border border-[#cfd5df] px-4 text-[12px] font-normal outline-none focus:border-electric"
                  />
                </label>
                <label className="grid gap-2 text-[11px] font-semibold text-navy">
                  Jumlah tamu
                  <input
                    type="number"
                    min={item.guests.min}
                    max={item.guests.max}
                    value={guests}
                    onChange={(event) => setGuests(event.target.value)}
                    className="h-12 rounded-[10px] border border-[#cfd5df] px-4 text-[12px] font-normal outline-none focus:border-electric"
                  />
                </label>
                <label className="grid gap-2 text-[11px] font-semibold text-navy min-[621px]:col-span-2">
                  Catatan tambahan
                  <textarea
                    value={note}
                    onChange={(event) => setNote(event.target.value)}
                    placeholder="Preferensi konsep, waktu, atau kebutuhan khusus"
                    className="min-h-24 resize-y rounded-[10px] border border-[#cfd5df] px-4 py-3 text-[12px] font-normal outline-none focus:border-electric"
                  />
                </label>
              </div>

              {error && (
                <p role="alert" className="mt-4 text-[11px] text-[#9d3127]">
                  {error}
                </p>
              )}

              <div className="mt-6 flex items-center justify-between gap-3">
                <Link
                  href={`/packages/${item.slug}`}
                  className="flex h-11 items-center gap-2 text-[11px] font-semibold text-muted"
                >
                  <ArrowLeft size={14} aria-hidden="true" />
                  Kembali
                </Link>
                <button
                  type="submit"
                  className="h-11 rounded-[10px] bg-navy px-5 text-[11px] font-semibold text-white"
                >
                  Tinjau ringkasan
                </button>
              </div>
            </form>

            <aside className="h-fit rounded-[16px] border border-line bg-white p-5">
              <div className="relative h-[150px] overflow-hidden rounded-[12px]">
                <Image
                  src={item.images[0]}
                  alt={item.name}
                  fill
                  sizes="400px"
                  className="object-cover"
                />
              </div>
              <p className="mt-4 text-[9px] font-semibold uppercase tracking-[.12em] text-electric">
                Paket dipilih
              </p>
              <h2 className="mt-1 text-[15px] font-semibold text-navy">
                {item.name}
              </h2>
              <p className="mt-2 text-[11px] text-muted">
                {item.vendor} · {item.location}
              </p>
              <p className="mt-4 text-[18px] font-bold text-navy">
                Rp{item.price.toLocaleString("id-ID")}
              </p>
            </aside>
          </div>
        )}

        {step === "summary" && (
          <div className="mx-auto max-w-[760px]">
            <div className="rounded-[16px] border border-line bg-white p-5 min-[621px]:p-7">
              <p className="text-[10px] font-bold uppercase tracking-[.12em] text-electric">
                Langkah 2 dari 3
              </p>
              <h1 className="mt-2 text-[26px] font-bold tracking-[-.04em] text-navy">
                Periksa ringkasan
              </h1>
              <div className="mt-6 grid gap-3 min-[621px]:grid-cols-2">
                {[
                  ["Nama acara", eventName],
                  ["Jenis acara", eventType],
                  ["Tanggal", date],
                  ["Lokasi", location],
                  ["Jumlah tamu", `${guests} orang`],
                  ["Paket", item.name],
                ].map(([label, value]) => (
                  <div
                    className="rounded-[10px] bg-canvas px-4 py-3"
                    key={label}
                  >
                    <p className="text-[9px] text-muted">{label}</p>
                    <p className="mt-1 text-[12px] font-semibold text-navy">
                      {value}
                    </p>
                  </div>
                ))}
              </div>
              {note && (
                <div className="mt-3 rounded-[10px] bg-canvas px-4 py-3">
                  <p className="text-[9px] text-muted">Catatan</p>
                  <p className="mt-1 text-[12px] text-navy">{note}</p>
                </div>
              )}

              <div className="mt-6 rounded-[12px] border border-gold/50 bg-[#fffaf0] p-4">
                <p className="flex items-start gap-2 text-[11px] leading-[1.65] text-navy">
                  <CalendarDays
                    size={16}
                    className="mt-0.5 shrink-0 text-gold"
                    aria-hidden="true"
                  />
                  Ini adalah ringkasan frontend. Belum ada pemesanan,
                  pembayaran, atau pemeriksaan ketersediaan yang benar-benar
                  dilakukan.
                </p>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setStep("details")}
                  className="h-11 rounded-[10px] border border-line px-4 text-[11px] font-semibold text-navy"
                >
                  Ubah informasi
                </button>
                <button
                  type="button"
                  onClick={() => setStep("confirmation")}
                  className="h-11 rounded-[10px] bg-navy px-5 text-[11px] font-semibold text-white"
                >
                  Lanjutkan
                </button>
              </div>
            </div>
          </div>
        )}

        {step === "confirmation" && (
          <div className="mx-auto max-w-[620px] rounded-[16px] border border-line bg-white p-6 text-center min-[621px]:p-8">
            <span className="mx-auto grid size-12 place-items-center rounded-full bg-[#edf3ff] text-electric">
              <Check size={22} aria-hidden="true" />
            </span>
            <p className="mt-5 text-[10px] font-bold uppercase tracking-[.12em] text-electric">
              Langkah 3 dari 3
            </p>
            <h1 className="mt-2 text-[26px] font-bold tracking-[-.04em] text-navy">
              Ringkasan siap ditinjau
            </h1>
            <p className="mx-auto mt-3 max-w-[470px] text-[12px] leading-[1.7] text-muted">
              Untuk melanjutkan dengan akun nyata, pengguna perlu masuk atau
              membuat akun. Proses ini belum membuat pesanan atau transaksi.
            </p>

            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                href={`/checkout/${item.slug}`}
                className="h-11 inline-flex items-center justify-center rounded-[10px] bg-navy px-5 text-[11px] font-semibold text-white"
              >
                Lanjut ke pembayaran
              </Link>
              <Link
                href={`/register/user?next=/packages/${item.slug}/booking`}
                className="h-11 inline-flex items-center justify-center rounded-[10px] border border-line px-5 text-[11px] font-semibold text-navy"
              >
                Daftar sebagai User
              </Link>
            </div>
            <Link
              href={`/packages/${item.slug}`}
              className="mt-5 inline-flex items-center gap-2 text-[11px] font-semibold text-electric"
            >
              <ArrowLeft size={14} aria-hidden="true" />
              Kembali ke detail paket
            </Link>
          </div>
        )}
      </Container>
    </main>
  );
}
