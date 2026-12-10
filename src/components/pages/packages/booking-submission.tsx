"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { CalendarDays, Check, MapPin, Users } from "lucide-react";
import { Container } from "../../site/ui";
import type { CatalogPackage } from "./catalog-data";

type GuestPackage = "100" | "50" | "";
type VenueType = "Restoran" | "Hotel" | "Gedung" | "";

const eventTypes = [
  "Wedding",
  "Seminar",
  "Corporate Gathering",
  "Meeting",
  "Product Launch",
  "Birthday",
  "Other",
];

const venueTypes: { name: Exclude<VenueType, "">; image: string }[] = [
  { name: "Restoran", image: "/images/packages/package-saver.jpg" },
  { name: "Hotel", image: "/images/packages/package-premium.jpg" },
  { name: "Gedung", image: "/images/landing/package-corporate.jpg" },
];

const serviceOptions = ["Sound System", "Artis/Hiburan", "Moderator"];

function getJakartaDate() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function formatDate(value: string) {
  if (!value) return "Belum Dipilih";
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(`${value}T00:00:00`));
}

export default function BookingSubmission({
  item,
}: {
  item: CatalogPackage;
}) {
  const [minimumDate] = useState(getJakartaDate);
  const [fullName, setFullName] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [address, setAddress] = useState("");
  const [eventType, setEventType] = useState("");
  const [date, setDate] = useState("");
  const [region, setRegion] = useState("");
  const [venueType, setVenueType] = useState<VenueType>("");
  const [guestPackage, setGuestPackage] = useState<GuestPackage>("");
  const [services, setServices] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [orderCreated, setOrderCreated] = useState(false);
  const [needsLogin, setNeedsLogin] = useState(false);
  const [orderError, setOrderError] = useState("");
  const [error, setError] = useState("");

  const guestCount = guestPackage ? Number(guestPackage) : 0;

  function toggleService(service: string) {
    setServices((current) =>
      current.includes(service)
        ? current.filter((item) => item !== service)
        : [...current, service],
    );
  }

  async function submitOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setOrderError("");
    setNeedsLogin(false);

    if (!item.isOrderable) {
      setError("Paket ini belum tersedia untuk permintaan pemesanan.");
      return;
    }

    if (
      !fullName.trim() ||
      !whatsapp.trim() ||
      !address.trim() ||
      !eventType ||
      !date ||
      !region ||
      !venueType ||
      !guestPackage
    ) {
      setError("Lengkapi semua informasi wajib sebelum mengirim permintaan.");
      return;
    }

    const phoneDigits = whatsapp.replace(/\D/g, "");
    if (phoneDigits.length < 8 || phoneDigits.length > 15) {
      setError("Nomor WhatsApp harus berisi 8–15 digit.");
      return;
    }

    if (date < minimumDate) {
      setError("Tanggal acara tidak boleh lebih awal dari hari ini.");
      return;
    }

    if (guestCount > item.guests.max) {
      setError(
        `Jumlah tamu melebihi kapasitas paket (${item.guests.max} orang).`,
      );
      return;
    }

    const requestNote = [
      `Nama lengkap: ${fullName.trim()}`,
      `WhatsApp: ${whatsapp.trim()}`,
      `Tipe venue: ${venueType}`,
      `Paket tamu: ${guestCount} orang`,
      `Layanan tambahan: ${services.length ? services.join(", ") : "Tidak ada"}`,
    ]
      .filter(Boolean)
      .join(" | ");

    if (requestNote.length > 1000) {
      setError("Ringkasan permintaan terlalu panjang. Persingkat catatan Anda.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/package-orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          packageId: item.slug,
          eventName: `${eventType} - ${fullName.trim()}`,
          eventType,
          eventDate: date,
          location: `${address.trim()}, ${region}`,
          guestCount,
          note: requestNote,
        }),
      });
      const result = (await response.json()) as {
        ok?: boolean;
        error?: string;
      };
      if (!response.ok || !result.ok) {
        setNeedsLogin(response.status === 401);
        setOrderError(
          result.error ?? "Permintaan pesanan belum berhasil dikirim.",
        );
        return;
      }
      setOrderCreated(true);
    } catch {
      setOrderError("Gagal terhubung ke server. Silakan coba kembali.");
    } finally {
      setSubmitting(false);
    }
  }

  if (orderCreated) {
    return (
      <main className="min-h-[65vh] bg-canvas">
        <Container className="py-12 min-[621px]:py-20">
          <section className="mx-auto max-w-[620px] rounded-[16px] border border-line bg-white p-6 text-center min-[621px]:p-8">
            <span className="mx-auto grid size-12 place-items-center rounded-full bg-[#edf3ff] text-electric">
              <Check size={22} aria-hidden="true" />
            </span>
            <p className="mt-5 text-[10px] font-bold uppercase tracking-[.12em] text-electric">
              Permintaan terkirim
            </p>
            <h1 className="mt-2 text-[26px] font-bold tracking-[-.04em] text-navy">
              Menunggu tindak lanjut EOHub
            </h1>
            <p className="mx-auto mt-3 max-w-[470px] text-[12px] leading-[1.7] text-muted">
              Permintaan Anda sudah diteruskan kepada tim EOHub untuk ditinjau.
              Belum ada pembayaran atau konfirmasi ketersediaan.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                href="/dashboard/acara-saya"
                className="inline-flex h-11 items-center justify-center rounded-[10px] bg-navy px-5 text-[11px] font-semibold text-white"
              >
                Lihat pesanan saya
              </Link>
              <Link
                href={`/packages/${item.slug}`}
                className="inline-flex h-11 items-center justify-center rounded-[10px] border border-line px-5 text-[11px] font-semibold text-navy"
              >
                Kembali ke detail paket
              </Link>
            </div>
          </section>
        </Container>
      </main>
    );
  }

  return (
    <main className="min-h-[calc(100vh-80px)] bg-canvas">
      <Container className="py-7 min-[621px]:py-10">
        <header className="mb-10 max-w-[760px] min-[621px]:mb-12">
          <h1 className="text-[clamp(32px,5vw,48px)] font-bold leading-[1.2] tracking-[-.02em] text-navy">
            Konfirmasi Rencana Acara Anda
          </h1>
          <p className="mt-4 text-[16px] leading-[1.6] text-muted">
            Lengkapi data berikut untuk mengirim permintaan kepada tim EOHub dan
            melihat estimasi acara Anda.
          </p>
        </header>

        <div className="grid items-start gap-6 min-[901px]:grid-cols-[minmax(0,1fr)_384px]">
          <form onSubmit={submitOrder} className="grid gap-6">
            <section className="rounded-[12px] border border-line bg-white p-6 shadow-[0_6px_20px_rgb(0_10_36_/_5%)] min-[621px]:p-8">
              <h2 className="flex items-center gap-3 text-[24px] font-semibold leading-[1.4] text-navy">
                <span className="grid size-10 place-items-center rounded-full bg-navy text-[16px] font-bold text-white">
                  1
                </span>
                Informasi Pribadi
              </h2>
              <div className="mt-8 grid gap-6 min-[621px]:grid-cols-2">
                <label className="grid gap-2 text-[14px] font-semibold uppercase tracking-[.05em] text-navy">
                  Nama Lengkap
                  <input
                    autoComplete="name"
                    maxLength={90}
                    required
                    value={fullName}
                    onChange={(event) => setFullName(event.target.value)}
                    placeholder="Contoh: Budi Santoso"
                    className="h-12 rounded-[12px] border border-[#cfd5df] bg-[#f7f8fa] px-4 text-[16px] font-normal normal-case tracking-normal outline-none transition focus:border-electric focus:ring-4 focus:ring-electric/10"
                  />
                </label>
                <label className="grid gap-2 text-[14px] font-semibold uppercase tracking-[.05em] text-navy">
                  Nomor WhatsApp
                  <input
                    autoComplete="tel"
                    inputMode="tel"
                    maxLength={24}
                    required
                    value={whatsapp}
                    onChange={(event) => setWhatsapp(event.target.value)}
                    placeholder="+62 812 3456 7890"
                    className="h-12 rounded-[12px] border border-[#cfd5df] bg-[#f7f8fa] px-4 text-[16px] font-normal normal-case tracking-normal outline-none transition focus:border-electric focus:ring-4 focus:ring-electric/10"
                  />
                </label>
                <label className="grid gap-2 text-[14px] font-semibold uppercase tracking-[.05em] text-navy min-[621px]:col-span-2">
                  Alamat Lengkap
                  <textarea
                    autoComplete="street-address"
                    maxLength={200}
                    required
                    value={address}
                    onChange={(event) => setAddress(event.target.value)}
                    placeholder="Masukkan alamat pengiriman invoice atau koordinasi..."
                    className="min-h-[96px] resize-y rounded-[12px] border border-[#cfd5df] bg-[#f7f8fa] px-4 py-3 text-[16px] font-normal normal-case tracking-normal outline-none transition focus:border-electric focus:ring-4 focus:ring-electric/10"
                  />
                </label>
              </div>
            </section>

            <section className="rounded-[12px] border border-line bg-white p-6 shadow-[0_6px_20px_rgb(0_10_36_/_5%)] min-[621px]:p-8">
              <h2 className="flex items-center gap-3 text-[24px] font-semibold leading-[1.4] text-navy">
                <span className="grid size-10 place-items-center rounded-full bg-navy text-[16px] font-bold text-white">
                  2
                </span>
                Detail Acara
              </h2>
              <div className="mt-8 grid gap-6 min-[621px]:grid-cols-2">
                <label className="grid gap-2 text-[14px] font-semibold uppercase tracking-[.05em] text-navy">
                  Pilih Jenis Event
                  <select
                    required
                    value={eventType}
                    onChange={(event) => setEventType(event.target.value)}
                    className="h-12 rounded-[12px] border border-[#cfd5df] bg-[#f7f8fa] px-4 text-[16px] font-normal normal-case tracking-normal outline-none transition focus:border-electric focus:ring-4 focus:ring-electric/10"
                  >
                    <option value="">Pilih Event</option>
                    {!eventTypes.includes(item.category) && (
                      <option value={item.category}>{item.category}</option>
                    )}
                    {eventTypes.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="grid gap-2 text-[14px] font-semibold uppercase tracking-[.05em] text-navy">
                  Tanggal Acara
                  <input
                    type="date"
                    min={minimumDate}
                    required
                    value={date}
                    onChange={(event) => setDate(event.target.value)}
                    className="h-12 rounded-[12px] border border-[#cfd5df] bg-[#f7f8fa] px-4 text-[16px] font-normal normal-case tracking-normal outline-none transition focus:border-electric focus:ring-4 focus:ring-electric/10"
                  />
                </label>
                <fieldset className="min-[621px]:col-span-2">
                  <legend className="mb-4 text-[14px] font-semibold uppercase tracking-[.05em] text-navy">
                    Lokasi Wilayah
                  </legend>
                  <div className="grid gap-2 min-[621px]:grid-cols-2">
                    {["Karesidenan Solo", "Karesidenan Jogja"].map((itemRegion) => (
                      <label
                        key={itemRegion}
                        className={`flex min-h-14 cursor-pointer items-center gap-3 rounded-[12px] border p-4 text-[16px] transition ${
                          region === itemRegion
                            ? "border-electric bg-[#f1f5ff]"
                            : "border-[#cfd5df] bg-white hover:border-electric"
                        }`}
                      >
                        <input
                          type="radio"
                          name="event-region"
                          required
                          value={itemRegion}
                          checked={region === itemRegion}
                          onChange={(event) => setRegion(event.target.value)}
                          className="size-3.5 accent-electric"
                        />
                        {itemRegion}
                      </label>
                    ))}
                  </div>
                </fieldset>
                <fieldset className="min-[621px]:col-span-2">
                  <legend className="mb-4 text-[14px] font-semibold uppercase tracking-[.05em] text-navy">
                    Tipe Venue
                  </legend>
                  <div className="grid gap-2 min-[621px]:grid-cols-3">
                    {venueTypes.map(({ name, image }) => (
                      <label
                        key={name}
                        className={`cursor-pointer overflow-hidden rounded-[12px] border transition ${
                          venueType === name
                            ? "border-electric ring-1 ring-electric"
                            : "border-[#cfd5df] hover:border-electric"
                        }`}
                      >
                        <input
                          type="radio"
                          name="venue-type"
                          required
                          value={name}
                          checked={venueType === name}
                          onChange={() => setVenueType(name)}
                          className="sr-only"
                        />
                        <span className="relative block h-32 bg-canvas">
                          <Image
                            src={image}
                            alt=""
                            fill
                            sizes="(max-width: 620px) 100vw, 30vw"
                            className="object-cover"
                          />
                        </span>
                        <span className="block bg-[#f7f8fa] p-4 text-[16px] font-semibold text-navy">
                          {name}
                        </span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              </div>
            </section>

            <section className="rounded-[12px] border border-line bg-white p-6 shadow-[0_6px_20px_rgb(0_10_36_/_5%)] min-[621px]:p-8">
              <h2 className="flex items-center gap-3 text-[24px] font-semibold leading-[1.4] text-navy">
                <span className="grid size-10 place-items-center rounded-full bg-navy text-[16px] font-bold text-white">
                  3
                </span>
                Paket &amp; Manajemen
              </h2>
              <fieldset className="mt-8">
                <legend className="mb-4 text-[14px] font-semibold uppercase tracking-[.05em] text-navy">
                  Paket Undangan
                </legend>
                <div className="grid gap-2 min-[621px]:grid-cols-2">
                  {[
                    {
                      value: "100" as const,
                      title: "Minimal 100 Tamu",
                      description:
                        "Ideal untuk perayaan keluarga besar atau gathering kantor.",
                    },
                    {
                      value: "50" as const,
                      title: "50 Tamu (Akad/Intimate)",
                      description:
                        "Pilihan khusus untuk acara yang lebih sakral dan privat.",
                    },
                  ].map((option) => (
                    <label
                      key={option.value}
                      className={`flex min-h-[112px] cursor-pointer gap-3 rounded-[12px] border p-6 transition ${
                        guestPackage === option.value
                          ? "border-electric bg-[#f1f5ff]"
                          : "border-[#cfd5df] hover:border-electric"
                      }`}
                    >
                      <input
                        type="radio"
                        name="guest-package"
                        required
                        value={option.value}
                        checked={guestPackage === option.value}
                        disabled={Number(option.value) > item.guests.max}
                        onChange={() => setGuestPackage(option.value)}
                        className="mt-1 size-3.5 shrink-0 accent-electric"
                      />
                      <span>
                        <span className="block text-[20px] font-bold text-navy">
                          {option.title}
                        </span>
                        <span className="mt-1 block text-[14px] leading-[1.5] text-muted">
                          {option.description}
                        </span>
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <fieldset className="mt-8">
                <legend className="mb-4 text-[14px] font-semibold uppercase tracking-[.05em] text-navy">
                  Item Event Management Tambahan
                </legend>
                <div className="grid gap-2 min-[621px]:grid-cols-3">
                  {serviceOptions.map((service) => (
                    <label
                      key={service}
                      className="flex min-h-14 cursor-pointer items-center gap-3 rounded-[12px] border border-[#cfd5df] bg-[#f7f8fa] p-4 text-[16px] text-navy transition hover:border-electric"
                    >
                      <input
                        type="checkbox"
                        checked={services.includes(service)}
                        onChange={() => toggleService(service)}
                        className="size-3.5 accent-electric"
                      />
                      {service}
                    </label>
                  ))}
                </div>
              </fieldset>
            </section>

            {(error || orderError) && (
              <div
                role="alert"
                className="rounded-[10px] border border-[#efc9c9] bg-[#fff4f2] px-4 py-3 text-[11px] text-[#8b3030]"
              >
                {error || orderError}
                {needsLogin && (
                  <div className="mt-3 flex flex-wrap gap-3">
                    <Link
                      href={`/login?portal=user&next=${encodeURIComponent(`/packages/${item.slug}/booking`)}`}
                      className="font-semibold underline"
                    >
                      Masuk sebagai client
                    </Link>
                    <Link
                      href={`/register/user?next=${encodeURIComponent(`/packages/${item.slug}/booking`)}`}
                      className="font-semibold underline"
                    >
                      Daftar client
                    </Link>
                  </div>
                )}
              </div>
            )}

            {!item.isOrderable && (
              <p
                role="status"
                className="rounded-[10px] border border-gold/50 bg-[#fffaf0] px-4 py-3 text-[11px] leading-[1.6] text-navy"
              >
                Paket ini belum tersedia untuk permintaan pemesanan online.
                Hubungi tim EOHub untuk informasi lebih lanjut.
              </p>
            )}

            <div className="flex flex-col-reverse gap-3 min-[621px]:flex-row">
              <button
                type="submit"
                disabled={submitting || !item.isOrderable}
                className="inline-flex min-h-14 flex-1 items-center justify-center rounded-[12px] bg-navy px-8 text-[18px] font-bold text-white shadow-[0_4px_12px_rgb(0_10_36_/_12%)] transition hover:bg-electric disabled:cursor-not-allowed disabled:opacity-55"
              >
                {submitting ? "Mengirim permintaan..." : "Kirim Permintaan ke EOHub"}
              </button>
              <Link
                href="/planner"
                className="inline-flex min-h-14 items-center justify-center rounded-[12px] border-2 border-navy px-8 text-[18px] font-bold text-navy transition hover:bg-white"
              >
                Kembali ke Planner
              </Link>
            </div>
          </form>

          <aside className="grid gap-4 min-[901px]:sticky min-[901px]:top-24">
            <section className="rounded-[12px] bg-[#142344] p-8 text-white shadow-[0_10px_24px_rgb(0_10_36_/_12%)]">
              <h2 className="border-b border-white/15 pb-4 text-[24px] font-semibold leading-[1.4]">
                Ringkasan Rencana
              </h2>
              <dl className="mt-6 grid gap-6">
                <div className="flex items-start gap-3">
                  <CalendarDays
                    size={15}
                    className="mt-0.5 text-gold"
                    aria-hidden="true"
                  />
                  <div>
                    <dt className="text-[12px] font-bold uppercase tracking-[.1em] text-[#bdc8dc]">
                      Jenis Acara
                    </dt>
                    <dd className="mt-1 text-[18px] font-semibold">
                      {eventType || "Belum Dipilih"}
                    </dd>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin
                    size={15}
                    className="mt-0.5 text-gold"
                    aria-hidden="true"
                  />
                  <div>
                    <dt className="text-[12px] font-bold uppercase tracking-[.1em] text-[#bdc8dc]">
                      Waktu &amp; Tempat
                    </dt>
                    <dd className="mt-1 text-[18px] font-semibold">
                      {date ? formatDate(date) : "—"}
                      {region ? ` · ${region}` : ""}
                    </dd>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Users
                    size={15}
                    className="mt-0.5 text-gold"
                    aria-hidden="true"
                  />
                  <div>
                    <dt className="text-[12px] font-bold uppercase tracking-[.1em] text-[#bdc8dc]">
                      Estimasi Tamu
                    </dt>
                    <dd className="mt-1 text-[18px] font-semibold">
                      {guestCount ? `${guestCount} Orang` : "—"}
                    </dd>
                  </div>
                </div>
              </dl>
              <div className="mt-10 rounded-[12px] border border-white/10 bg-white/10 p-4">
                <p className="text-[14px] leading-[1.6] text-[#e2e8f2]">
                  Permintaan akan diproses oleh tim admin EOHub untuk verifikasi
                  dan estimasi biaya. Hasilnya akan muncul pada dashboard Anda.
                </p>
              </div>
              <div className="relative mt-6 h-40 overflow-hidden rounded-[12px]">
                <Image
                  src="/images/how-it-works/human-consultants.jpg"
                  alt="Tim EOHub berkoordinasi untuk sebuah acara"
                  fill
                  sizes="300px"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-navy/90 to-transparent" />
                <p className="absolute inset-x-6 bottom-6 text-[16px] font-bold italic text-white">
                  Orchestrating Excellence.
                </p>
              </div>
            </section>

            <section className="rounded-[12px] border border-line bg-white p-6">
              <p className="text-[12px] font-semibold uppercase tracking-[.1em] text-electric">
                Paket dari EOHub
              </p>
              <p className="mt-1 text-[16px] font-semibold text-navy">
                {item.name}
              </p>
              <p className="mt-2 text-[14px] text-muted">
                {item.location} · Hingga {item.guests.max.toLocaleString("id-ID")} tamu
              </p>
              <p className="mt-3 text-[20px] font-bold text-navy">
                Rp{item.price.toLocaleString("id-ID")}
              </p>
            </section>
          </aside>
        </div>
      </Container>
    </main>
  );
}
