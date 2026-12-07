"use client";

import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BriefcaseBusiness,
  Camera,
  Check,
  Shirt,
  ConciergeBell,
  CarFront,
  Heart,
  Hotel,
  LampDesk,
  Mail,
  Mic2,
  Music2,
  PartyPopper,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Utensils,
  Volume2,
  MapPin,
} from "lucide-react";
import { useState } from "react";

type Priority = "must" | "flexible" | "not-needed";

const eventTypes = [
  {
    name: "Wedding",
    description: "Susun pernikahan dan resepsi yang sesuai dengan cerita Anda.",
    icon: Heart,
  },
  {
    name: "Corporate",
    description: "Rencanakan konferensi, gathering, atau pertemuan perusahaan.",
    icon: BriefcaseBusiness,
  },
  {
    name: "Social Gala",
    description: "Atur ulang tahun, perayaan, dan acara sosial lainnya.",
    icon: PartyPopper,
  },
  {
    name: "Konsep Khusus",
    description: "Rancang acara dengan kebutuhan dan format yang unik.",
    icon: SlidersHorizontal,
  },
];

const priorities = [
  { id: "venue", name: "Venue", icon: MapPin },
  { id: "catering", name: "Catering", icon: Utensils },
  { id: "decoration", name: "Decoration", icon: PartyPopper },
  { id: "mc", name: "MC", icon: Mic2 },
  { id: "entertainment", name: "Entertainment", icon: Music2 },
  { id: "documentation", name: "Documentation", icon: Camera },
  { id: "sound", name: "Sound System", icon: Volume2 },
  { id: "led", name: "LED Screen", icon: LampDesk },
  { id: "makeup", name: "Makeup & Hair", icon: Sparkles },
  { id: "wardrobe", name: "Wardrobe", icon: Shirt },
  { id: "transportation", name: "Transportation", icon: CarFront },
  { id: "accommodation", name: "Accommodation", icon: Hotel },
  { id: "souvenir", name: "Souvenir", icon: ConciergeBell },
  { id: "security", name: "Security", icon: ShieldCheck },
  { id: "invitation", name: "Invitation", icon: Mail },
];

export default function EventPlannerWizard({
  embedded = false,
}: {
  embedded?: boolean;
}) {
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5 | 6 | 7 | 8>(1);
  const [eventType, setEventType] = useState("Wedding");
  const [location, setLocation] = useState("Yogyakarta");
  const [guestCount, setGuestCount] = useState("250");
  const [concept, setConcept] = useState("Modern Elegance");
  const [budget, setBudget] = useState("100000000");
  const [prioritiesState, setPrioritiesState] = useState<
    Record<string, Priority>
  >(
    Object.fromEntries(
      priorities.map((item) => [item.id, "flexible"]),
    ) as Record<string, Priority>,
  );
  const [savedMessage, setSavedMessage] = useState("");

  function setPriority(id: string, value: Priority) {
    setPrioritiesState((current) => ({ ...current, [id]: value }));
  }

  function saveDraft() {
    try {
      window.sessionStorage.setItem(
        "eohub-event-planner-draft",
        JSON.stringify({
          eventType,
          location,
          guestCount,
          concept,
          budget,
          priorities: prioritiesState,
        }),
      );
      setSavedMessage("Draft tersimpan di sesi browser ini.");
    } catch {
      setSavedMessage(
        "Penyimpanan browser tidak tersedia. Draft hanya tersimpan selama halaman ini terbuka.",
      );
    }
  }

  return (
    <div className={`${embedded ? "" : "min-h-screen"} bg-canvas font-eohub text-navy`}>
      {!embedded && <header className="h-[72px] border-b border-line bg-white">
        <div className="mx-auto flex h-full w-[calc(100%-40px)] max-w-[1280px] items-center justify-between min-[621px]:w-[calc(100%-64px)]">
          <Link href="/" className="text-[20px] font-bold tracking-[-.04em]">
            EO<span className="text-electric">Hub</span>
          </Link>
          <div className="text-[10px] font-semibold text-muted">
            Perencana Acara
          </div>
          <button
            type="button"
            onClick={saveDraft}
            className="h-9 rounded-[9px] border border-line px-3 text-[10px] font-semibold text-navy"
          >
            Simpan Draft
          </button>
        </div>
      </header>}

      {step === 1 ? (
        <div className="mx-auto grid min-h-[calc(100vh-72px)] w-[calc(100%-40px)] max-w-[1280px] gap-5 py-5 min-[621px]:w-[calc(100%-64px)] min-[621px]:py-8 lg:grid-cols-[220px_1fr]">
          <aside className="hidden flex-col rounded-[18px] border border-line bg-white p-5 lg:flex">
            <p className="text-[9px] font-bold text-muted">Langkah 1 dari 8</p>
            <nav className="mt-5 grid gap-2" aria-label="Tahap perencanaan">
              {[
                "Jenis Acara",
                "Lokasi",
                "Tamu",
                "Konsep",
                "Budget",
                "Prioritas",
                "Vendor",
                "Ringkasan",
              ].map((label, index) => (
                <div
                  key={label}
                  className={`flex h-10 items-center gap-3 rounded-[9px] px-3 text-[11px] ${
                    index + 1 === step
                      ? "bg-electric text-white"
                      : "text-muted"
                  }`}
                >
                  {index + 1 === step ? (
                    <Check size={15} aria-hidden="true" />
                  ) : (
                    <span className="size-4 rounded-full border border-line" />
                  )}
                  {label}
                </div>
              ))}
            </nav>
            <button
              type="button"
              onClick={saveDraft}
              className="mt-auto h-10 rounded-[9px] border border-line text-[10px] font-semibold"
            >
              Simpan Draft
            </button>
          </aside>

          <section className="rounded-[18px] border border-line bg-white p-5 min-[621px]:p-8">
            <p className="text-[10px] font-bold uppercase tracking-[.12em] text-electric">
              Langkah 1 dari 8
            </p>
            <div className="mt-3">
              <h1 className="text-[32px] font-bold leading-[1.12] tracking-[-.05em] min-[621px]:text-[42px]">
                Pilih Jenis Acara
              </h1>
              <p className="mt-2 text-[12px] leading-[1.7] text-muted">
                Mulai rencanakan acara dengan memilih kategori yang paling sesuai.
              </p>
            </div>

            <div className="mt-7 grid gap-3 min-[621px]:grid-cols-2">
              {eventTypes.map(({ name, description, icon: Icon }) => (
                <button
                  type="button"
                  key={name}
                  aria-pressed={eventType === name}
                  onClick={() => setEventType(name)}
                  className={`min-h-[150px] rounded-[16px] border p-5 text-left transition ${
                    eventType === name
                      ? "border-electric bg-[#f1f5ff] ring-1 ring-electric"
                      : "border-line bg-white hover:border-navy"
                  }`}
                >
                  <span
                    className={`grid size-10 place-items-center rounded-full ${
                      eventType === name
                        ? "bg-electric text-white"
                        : "bg-canvas text-navy"
                    }`}
                  >
                    <Icon size={19} aria-hidden="true" />
                  </span>
                  <h2 className="mt-5 text-[16px] font-bold">{name}</h2>
                  <p className="mt-2 max-w-[300px] text-[11px] leading-[1.65] text-muted">
                    {description}
                  </p>
                </button>
              ))}
            </div>

            <div className="mt-8 flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setStep(2);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="flex h-11 items-center gap-2 rounded-[10px] bg-navy px-5 text-[11px] font-semibold text-white"
              >
                Lanjut
                <ArrowRight size={15} aria-hidden="true" />
              </button>
            </div>
          </section>
        </div>
      ) : step === 6 ? (
        <section className="mx-auto w-[calc(100%-40px)] max-w-[1280px] py-10 min-[621px]:w-[calc(100%-64px)] min-[621px]:py-14">
          <header>
            <p className="text-[10px] font-bold uppercase tracking-[.12em] text-electric">
              Langkah 6 dari 8
            </p>
            <h1 className="mt-3 text-[32px] font-bold leading-[1.12] tracking-[-.05em] min-[621px]:text-[42px]">
              Tentukan Prioritas
            </h1>
            <p className="mt-3 max-w-[620px] text-[12px] leading-[1.7] text-muted">
              Tandai kebutuhan utama agar anggaran dan layanan dapat disusun
              dengan lebih terarah.
            </p>
            <div className="mt-6 flex gap-2 overflow-hidden" aria-label="Progress wizard">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((item) => (
                <span
                  key={item}
                  className={`h-1.5 w-10 rounded-full ${
                      item <= step ? "bg-electric" : "bg-[#dfe3e9]"
                  }`}
                />
              ))}
            </div>
          </header>

          <div className="mt-8 grid gap-4 min-[621px]:grid-cols-2 min-[901px]:grid-cols-3">
            {priorities.map(({ id, name, icon: Icon }) => (
              <fieldset
                key={id}
                className="rounded-[16px] border border-line bg-white p-5"
              >
                <legend className="sr-only">{name}</legend>
                <div className="flex items-center gap-3 border-b border-line pb-4">
                  <span className="grid size-10 place-items-center rounded-full bg-[#edf3ff] text-electric">
                    <Icon size={18} aria-hidden="true" />
                  </span>
                  <h2 className="text-[13px] font-bold">{name}</h2>
                </div>
                <div className="mt-4 grid gap-2.5">
                  {[
                    ["must", "Harus Ada (Must Have)"],
                    ["flexible", "Boleh Disesuaikan (Flexible)"],
                    ["not-needed", "Tidak Dibutuhkan (Not Needed)"],
                  ].map(([value, label]) => (
                    <label
                      key={value}
                      className="flex cursor-pointer items-center gap-2 text-[10px] text-[#4f5867]"
                    >
                      <input
                        type="radio"
                        name={id}
                        value={value}
                        checked={prioritiesState[id] === value}
                        onChange={() => setPriority(id, value as Priority)}
                        className="size-3.5 accent-electric"
                      />
                      {label}
                    </label>
                  ))}
                </div>
              </fieldset>
            ))}
          </div>

          {savedMessage && (
            <p
              role="status"
              className="mt-5 rounded-[10px] border border-[#cfdcf5] bg-[#edf3ff] px-4 py-3 text-[11px] text-navy"
            >
              {savedMessage}
            </p>
          )}

          <div className="mt-8 flex items-center justify-between">
            <button
              type="button"
              onClick={() => setStep(5)}
              className="flex h-11 items-center gap-2 rounded-[10px] border border-line bg-white px-4 text-[10px] font-semibold"
            >
              <ArrowLeft size={14} aria-hidden="true" />
              Kembali
            </button>
            <button
              type="button"
              onClick={() => {
                setSavedMessage(
                  `Pilihan ${eventType} tersimpan secara lokal. Tidak ada rekomendasi atau transaksi dikirim ke server.`,
                );
                setStep(7);
              }}
              className="flex h-11 items-center gap-2 rounded-[10px] bg-navy px-5 text-[10px] font-semibold text-white"
            >
              Lanjut ke layanan
              <ArrowRight size={14} aria-hidden="true" />
            </button>
          </div>
        </section>
      ) : (
        <section className="mx-auto w-[calc(100%-40px)] max-w-[1280px] py-8 min-[621px]:w-[calc(100%-64px)] min-[621px]:py-12">
          <header>
            <p className="text-[10px] font-bold uppercase tracking-[.12em] text-electric">
              Langkah {step} dari 8
            </p>
            <h1 className="mt-3 text-[32px] font-bold leading-[1.12] tracking-[-.05em] min-[621px]:text-[42px]">
              {step === 2 && "Pilih Lokasi"}
              {step === 3 && "Perkirakan Jumlah Tamu"}
              {step === 4 && "Tentukan Konsep Acara"}
              {step === 5 && "Atur Anggaran"}
              {step === 7 && "Pilih Layanan Utama"}
              {step === 8 && "Tinjau Rencana"}
            </h1>
            <div className="mt-6 flex gap-2 overflow-hidden" aria-label="Progress wizard">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((item) => (
                <span key={item} className={`h-1.5 w-10 rounded-full ${item <= step ? "bg-electric" : "bg-[#dfe3e9]"}`} />
              ))}
            </div>
          </header>

          {step === 2 && (
            <div className="mt-8 grid gap-3 min-[621px]:grid-cols-2">
              {["Yogyakarta", "Jakarta", "Bali", "Bandung"].map((city) => (
                <button key={city} type="button" onClick={() => setLocation(city)} aria-pressed={location === city} className={`h-24 rounded-[14px] border p-5 text-left ${location === city ? "border-electric bg-[#edf3ff]" : "border-line bg-white"}`}>
                  <MapPin size={18} className={location === city ? "text-electric" : "text-muted"} />
                  <p className="mt-4 text-[12px] font-bold">{city}</p>
                </button>
              ))}
            </div>
          )}

          {step === 3 && (
            <div className="mt-8 max-w-[520px] rounded-[14px] border border-line bg-white p-6">
              <label className="text-[10px] font-semibold" htmlFor="guest-count">Jumlah tamu</label>
              <input id="guest-count" type="number" min="1" value={guestCount} onChange={(event) => setGuestCount(event.target.value)} className="mt-3 h-12 w-full rounded-[9px] border border-line px-4 text-[15px] font-bold outline-none focus:border-electric" />
              <p className="mt-2 text-[9px] text-muted">Gunakan perkiraan awal. Angka bisa diperbarui nanti.</p>
            </div>
          )}

          {step === 4 && (
            <div className="mt-8 grid gap-3 min-[621px]:grid-cols-3">
              {["Modern Elegance", "Garden Romantic", "Timeless Classic"].map((style) => (
                <button key={style} type="button" onClick={() => setConcept(style)} aria-pressed={concept === style} className={`min-h-[120px] rounded-[14px] border p-5 text-left ${concept === style ? "border-electric bg-[#edf3ff]" : "border-line bg-white"}`}>
                  <SlidersHorizontal size={18} className={concept === style ? "text-electric" : "text-muted"} />
                  <p className="mt-5 text-[12px] font-bold">{style}</p>
                </button>
              ))}
            </div>
          )}

          {step === 5 && (
            <div className="mt-8 max-w-[520px] rounded-[14px] border border-line bg-white p-6">
              <label className="text-[10px] font-semibold" htmlFor="event-budget">Anggaran acara (IDR)</label>
              <input id="event-budget" type="number" min="0" value={budget} onChange={(event) => setBudget(event.target.value)} className="mt-3 h-12 w-full rounded-[9px] border border-line px-4 text-[15px] font-bold outline-none focus:border-electric" />
            </div>
          )}

          {step === 7 && (
            <div className="mt-8 grid gap-3 min-[621px]:grid-cols-2">
              {["Venue", "Catering", "Dekorasi", "Fotografi"].map((vendor) => (
                <label key={vendor} className="flex h-16 cursor-pointer items-center gap-3 rounded-[12px] border border-line bg-white px-4 text-[11px] font-semibold">
                  <input type="checkbox" defaultChecked className="size-4 accent-electric" />
                  {vendor}
                </label>
              ))}
            </div>
          )}

          {step === 8 && (
            <div className="mt-8 grid gap-4 min-[621px]:grid-cols-2">
              <div className="rounded-[14px] border border-line bg-white p-6">
                <p className="text-[9px] font-bold uppercase tracking-[.12em] text-electric">Ringkasan rencana</p>
                <dl className="mt-5 grid grid-cols-2 gap-4 text-[10px]"><div><dt className="text-muted">Acara</dt><dd className="mt-1 font-bold">{eventType}</dd></div><div><dt className="text-muted">Lokasi</dt><dd className="mt-1 font-bold">{location}</dd></div><div><dt className="text-muted">Tamu</dt><dd className="mt-1 font-bold">{guestCount} orang</dd></div><div><dt className="text-muted">Konsep</dt><dd className="mt-1 font-bold">{concept}</dd></div></dl>
              </div>
              <div className="rounded-[14px] bg-navy p-6 text-white"><p className="text-[9px] text-[#bdc8dc]">Anggaran awal</p><p className="mt-3 text-[24px] font-bold">Rp{Number(budget || 0).toLocaleString("id-ID")}</p><p className="mt-4 text-[9px] leading-relaxed text-[#bdc8dc]">Rencana tersimpan hanya pada sesi ini. Tidak ada transaksi atau pengiriman data ke server.</p></div>
            </div>
          )}

          {savedMessage && (
            <p role="status" className="mt-5 rounded-[10px] border border-[#cfdcf5] bg-[#edf3ff] px-4 py-3 text-[11px]">{savedMessage}</p>
          )}

          {step === 8 && savedMessage && (
            <Link
              href="/packages"
              className="mt-4 inline-flex h-11 items-center justify-center rounded-[10px] bg-electric px-5 text-[11px] font-semibold text-white"
            >
              Jelajahi paket acara
            </Link>
          )}

          <div className="mt-8 flex items-center justify-between">
            <button type="button" onClick={() => setStep(step === 2 ? 1 : (step - 1) as 1 | 2 | 3 | 4 | 5 | 6 | 7)} className="flex h-11 items-center gap-2 rounded-[10px] border border-line bg-white px-4 text-[10px] font-semibold">
              <ArrowLeft size={14} /> Kembali
            </button>
            <button type="button" onClick={() => {
              if (step < 8) {
                setStep((step + 1) as 2 | 3 | 4 | 5 | 6 | 7 | 8);
                window.scrollTo({ top: 0, behavior: "smooth" });
              } else {
                saveDraft();
              }
            }} className="flex h-11 items-center gap-2 rounded-[10px] bg-navy px-5 text-[10px] font-semibold text-white">
              {step === 8 ? "Simpan Rencana" : "Lanjut"} <ArrowRight size={14} />
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
