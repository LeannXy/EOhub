"use client";

import Link from "next/link";
import { useState } from "react";
import { CalendarDays, CheckCircle2, MessageSquare, ReceiptText, Users } from "lucide-react";
import PersonalDashboard from "@/components/user/personal-dashboard";

export default function EventDetailPage() {
  const [tab, setTab] = useState("Overview");
  const tabs = ["Overview", "Timeline & Tugas", "Vendor & Layanan", "Anggaran & Pembayaran", "Dokumen", "Tamu & Undangan", "Pesan"];

  return (
    <PersonalDashboard activeSection="acara-saya">
      <section className="mt-6">
        <div className="flex items-start justify-between gap-4">
          <div><p className="text-[9px] font-bold uppercase tracking-[.12em] text-electric">Acara saya</p><h1 className="mt-2 text-[26px] font-bold text-navy">Wedding Yani & Partner</h1></div>
          <Link href="/dashboard/acara-selesai/review" className="hidden h-10 items-center rounded-[9px] border border-line px-4 text-[10px] font-semibold text-navy min-[621px]:flex">Berikan ulasan</Link>
        </div>
        <div className="mt-5 flex gap-2 overflow-x-auto border-b border-line">
          {tabs.map((item) => <button key={item} type="button" onClick={() => setTab(item)} className={`shrink-0 border-b-2 px-3 py-3 text-[10px] font-semibold ${tab === item ? "border-electric text-electric" : "border-transparent text-muted"}`}>{item}</button>)}
        </div>
        {tab === "Overview" ? (
          <div className="mt-5 grid gap-4 min-[901px]:grid-cols-[1fr_280px]">
            <section className="rounded-[14px] border border-line bg-white p-5">
              <h2 className="text-[15px] font-semibold text-navy">Ringkasan acara</h2>
              <div className="mt-5 grid gap-3 min-[621px]:grid-cols-2">{[["Tanggal", "20 Desember 2026", CalendarDays],["Lokasi","The Westlake, Yogyakarta",Users],["Status","Booked",CheckCircle2],["Pesan","2 percakapan aktif",MessageSquare]].map(([label,value,Icon]) => { const ItemIcon = Icon as typeof CalendarDays; return <div key={String(label)} className="flex items-center gap-3 rounded-[10px] bg-canvas p-3"><span className="grid size-9 place-items-center rounded-[8px] bg-white text-electric"><ItemIcon size={16}/></span><div><p className="text-[8px] text-muted">{String(label)}</p><p className="mt-1 text-[10px] font-semibold text-navy">{String(value)}</p></div></div>;})}</div>
            </section>
            <aside className="rounded-[14px] border border-line bg-white p-5"><p className="text-[9px] font-bold uppercase tracking-[.12em] text-muted">Pembayaran</p><p className="mt-3 text-[20px] font-bold text-navy">Rp26.550.000</p><p className="mt-1 text-[9px] text-muted">DP terbayar · 30% dari total</p><Link href="/invoice/wedding-essential-jogja" className="mt-5 flex h-10 items-center justify-center gap-2 rounded-[9px] border border-line text-[10px] font-semibold"><ReceiptText size={14}/>Lihat invoice</Link></aside>
          </div>
        ) : (
          <div className="mt-5 rounded-[14px] border border-dashed border-line bg-white p-8 text-center"><p className="text-[12px] font-semibold text-navy">{tab}</p><p className="mt-2 text-[10px] text-muted">Konten terintegrasi pada pusat detail acara ini.</p></div>
        )}
      </section>
    </PersonalDashboard>
  );
}
