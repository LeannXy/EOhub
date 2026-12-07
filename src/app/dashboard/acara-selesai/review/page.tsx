"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Star } from "lucide-react";
import PersonalDashboard from "@/components/user/personal-dashboard";

export default function ReviewPage() {
  const [rating, setRating] = useState(5);
  const [review, setReview] = useState("");
  const [submitted, setSubmitted] = useState(false);

  return (
    <PersonalDashboard activeSection="acara-saya">
      {submitted ? (
        <section className="mt-6 rounded-[14px] border border-line bg-white p-8 text-center">
          <span className="mx-auto grid size-12 place-items-center rounded-full bg-[#edf3ff] text-electric"><Check size={22} /></span>
          <h1 className="mt-4 text-[22px] font-bold text-navy">Ulasan tersimpan</h1>
          <p className="mt-2 text-[11px] text-muted">Tanggapan Anda disimpan sebagai simulasi frontend dan dapat digunakan untuk ulasan penyedia.</p>
          <Link href="/dashboard/acara-saya" className="mt-5 inline-flex h-10 items-center rounded-[9px] bg-navy px-4 text-[10px] font-semibold text-white">Kembali ke acara saya</Link>
        </section>
      ) : (
        <section className="mt-6 max-w-[680px] rounded-[14px] border border-line bg-white p-5 min-[621px]:p-7">
          <p className="text-[9px] font-bold uppercase tracking-[.12em] text-electric">Ulasan pasca-acara</p>
          <h1 className="mt-2 text-[24px] font-bold text-navy">Wedding Yani & Partner</h1>
          <label className="mt-6 block text-[10px] font-semibold text-navy">Rating penyelenggaraan
            <div className="mt-3 flex gap-2">{[1,2,3,4,5].map((value) => <button key={value} type="button" onClick={() => setRating(value)} aria-label={`Rating ${value}`}><Star size={24} fill={value <= rating ? "#F8BD45" : "none"} className={value <= rating ? "text-gold" : "text-[#b8bec8]"}/></button>)}</div>
          </label>
          <label className="mt-6 block text-[10px] font-semibold text-navy">Ulasan
            <textarea value={review} onChange={(event) => setReview(event.target.value)} placeholder="Bagikan pengalaman dari pelaksanaan acara..." className="mt-2 min-h-28 w-full resize-y rounded-[10px] border border-line px-4 py-3 text-[11px] font-normal outline-none focus:border-electric" />
          </label>
          <button type="button" disabled={!review.trim()} onClick={() => setSubmitted(true)} className="mt-5 h-11 rounded-[9px] bg-navy px-5 text-[11px] font-semibold text-white disabled:opacity-40">Kirim ulasan</button>
        </section>
      )}
    </PersonalDashboard>
  );
}
