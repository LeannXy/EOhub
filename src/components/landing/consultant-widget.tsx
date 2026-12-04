"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, MessageCircle, X } from "lucide-react";

const topics = [
  {
    label: "Rencanakan Wedding",
    description: "Lihat paket yang tersedia untuk acara Anda.",
    href: "/packages",
  },
  {
    label: "Buat Acara Perusahaan",
    description: "Pelajari proses perencanaan EOHub.",
    href: "/how-it-works",
  },
  {
    label: "Hitung Anggaran",
    description: "Bandingkan estimasi paket acara.",
    href: "/packages",
  },
];

export default function ConsultantWidget() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="fixed bottom-5 right-5 z-30 flex flex-col items-end gap-3">
      <section
        className="w-[min(360px,calc(100vw-32px))] overflow-hidden rounded-[18px] border border-white/60 bg-white shadow-[0_20px_55px_rgb(0_10_36_/_22%)]"
        id="consultant-panel"
        hidden={!isOpen}
        aria-labelledby="consultant-title"
      >
          <div className="flex items-center justify-between bg-navy px-4 py-3 text-white">
            <div>
              <h2 className="text-sm font-semibold" id="consultant-title">
                Konsultan EOHub
              </h2>
              <p className="mt-0.5 text-[10px] text-white/70">
                Asisten perencanaan acara
              </p>
            </div>
            <button
              className="grid size-8 place-items-center rounded-full text-white/80 transition hover:bg-white/10 hover:text-white"
              type="button"
              aria-label="Tutup panel konsultan"
              onClick={() => setIsOpen(false)}
            >
              <X size={17} aria-hidden="true" />
            </button>
          </div>
          <div className="p-4">
            <p className="rounded-[12px] rounded-tl-sm bg-canvas p-3 text-xs leading-relaxed text-navy">
              Halo! Pilih topik untuk melihat informasi EOHub yang sesuai.
            </p>
            <p className="mt-3 text-[10px] leading-relaxed text-muted">
              Demo antarmuka ini mengarahkan Anda ke halaman terkait dan tidak
              mengirim pesan atau membuat pemesanan.
            </p>
            <div className="mt-4 grid gap-2">
              {topics.map((topic) => (
                <Link
                  className="flex items-center justify-between gap-3 rounded-[10px] border border-line px-3 py-2.5 transition hover:border-electric hover:bg-[#f6f8ff]"
                  href={topic.href}
                  key={topic.label}
                  onClick={() => setIsOpen(false)}
                >
                  <span>
                    <strong className="block text-[11px] font-semibold text-navy">
                      {topic.label}
                    </strong>
                    <small className="mt-1 block text-[10px] text-muted">
                      {topic.description}
                    </small>
                  </span>
                  <ArrowRight
                    className="shrink-0 text-electric"
                    size={15}
                    aria-hidden="true"
                  />
                </Link>
              ))}
            </div>
          </div>
      </section>
      <button
        className="inline-flex min-h-12 items-center gap-2 rounded-full bg-electric px-4 text-xs font-semibold text-white shadow-[0_10px_28px_rgb(0_81_213_/_28%)] transition hover:-translate-y-0.5 hover:bg-[#0047bd] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric"
        type="button"
        aria-expanded={isOpen}
        aria-controls="consultant-panel"
        onClick={() => setIsOpen((open) => !open)}
      >
        {isOpen ? (
          <X size={18} aria-hidden="true" />
        ) : (
          <MessageCircle size={18} aria-hidden="true" />
        )}
        {isOpen ? "Tutup" : "Tanya EOHub"}
      </button>
    </div>
  );
}
