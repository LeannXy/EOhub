"use client";

import { useState } from "react";
import Link from "next/link";
import { notFound, useParams } from "next/navigation";
import { Check, CreditCard, Landmark, QrCode } from "lucide-react";
import SiteLayout from "@/components/site/site-layout";
import { Container } from "@/components/site/ui";
import { catalogPackages } from "@/components/pages/packages/catalog-data";

export default function CheckoutPage() {
  const { slug } = useParams<{ slug: string }>();
  const [method, setMethod] = useState("Virtual Account");
  const [completed, setCompleted] = useState(false);
  const item = catalogPackages.find((entry) => entry.slug === slug);
  if (!item) notFound();
  const dp = Math.round(item.price * 0.3);
  const remaining = item.price - dp;
  const invoiceId = item.slug;

  const methods = [
    { name: "Virtual Account", icon: Landmark, detail: "BCA · BNI · Mandiri" },
    { name: "QRIS", icon: QrCode, detail: "QR aktif 24 jam" },
    { name: "Transfer Bank", icon: CreditCard, detail: "Verifikasi instruksi transfer" },
  ];

  return (
    <SiteLayout activeHref="/packages">
      <main className="bg-canvas">
        <Container className="py-8 min-[621px]:py-12">
          {!completed ? (
            <div className="mx-auto max-w-[820px]">
              <p className="text-[10px] font-bold uppercase tracking-[.12em] text-electric">Simulasi pembayaran</p>
              <h1 className="mt-2 text-[30px] font-bold tracking-[-.04em] text-navy">Konfirmasi dan pembayaran DP</h1>
              <div className="mt-7 grid gap-5 min-[901px]:grid-cols-[1fr_300px]">
                <section className="rounded-[16px] border border-line bg-white p-5">
                  <h2 className="text-[15px] font-semibold text-navy">Pilih metode</h2>
                  <div className="mt-4 grid gap-3">
                    {methods.map(({ name, icon: Icon, detail }) => (
                      <button key={name} type="button" onClick={() => setMethod(name)} className={`flex items-center gap-3 rounded-[12px] border p-4 text-left ${method === name ? "border-electric bg-[#f4f7ff]" : "border-line"}`}>
                        <span className="grid size-10 place-items-center rounded-[9px] bg-canvas text-navy"><Icon size={18} /></span>
                        <span className="flex-1"><strong className="block text-[12px]">{name}</strong><small className="mt-1 block text-[9px] text-muted">{detail}</small></span>
                        {method === name && <Check size={16} className="text-electric" />}
                      </button>
                    ))}
                  </div>
                  <div className="mt-5 rounded-[12px] bg-canvas p-4 text-[11px] leading-[1.8] text-muted">
                    Instruksi untuk <strong className="text-navy">{method}</strong> akan ditampilkan sebagai simulasi. Tidak ada dana atau transaksi nyata yang diproses.
                  </div>
                </section>
                <aside className="h-fit rounded-[16px] border border-line bg-white p-5">
                  <p className="text-[9px] font-bold uppercase tracking-[.12em] text-muted">Ringkasan</p>
                  <h2 className="mt-2 text-[14px] font-semibold text-navy">{item.name}</h2>
                  <div className="mt-5 grid gap-3 border-t border-line pt-4 text-[11px]"><div className="flex justify-between"><span className="text-muted">Total</span><strong>Rp{item.price.toLocaleString("id-ID")}</strong></div><div className="flex justify-between"><span className="text-muted">DP 30%</span><strong>Rp{dp.toLocaleString("id-ID")}</strong></div><div className="flex justify-between"><span className="text-muted">Sisa</span><strong>Rp{remaining.toLocaleString("id-ID")}</strong></div></div>
                  <button type="button" onClick={() => setCompleted(true)} className="mt-5 h-11 w-full rounded-[9px] bg-navy text-[11px] font-semibold text-white">Selesaikan simulasi</button>
                </aside>
              </div>
            </div>
          ) : (
            <div className="mx-auto max-w-[620px] rounded-[16px] border border-line bg-white p-7 text-center">
              <span className="mx-auto grid size-12 place-items-center rounded-full bg-[#edf3ff] text-electric"><Check size={22} /></span>
              <h1 className="mt-5 text-[28px] font-bold text-navy">Instruksi simulasi siap</h1>
              <p className="mt-3 text-[12px] leading-[1.7] text-muted">Booking {invoiceId.toUpperCase()} dan instruksi {method} disiapkan secara lokal. Tidak ada pembayaran yang benar-benar terjadi.</p>
              <div className="mt-6 flex flex-wrap justify-center gap-3"><Link href={`/invoice/${invoiceId}`} className="h-11 inline-flex items-center justify-center rounded-[9px] bg-navy px-5 text-[11px] font-semibold text-white">Lihat invoice</Link><Link href="/dashboard/acara-saya" className="h-11 inline-flex items-center justify-center rounded-[9px] border border-line px-5 text-[11px] font-semibold text-navy">Ke acara saya</Link></div>
            </div>
          )}
        </Container>
      </main>
    </SiteLayout>
  );
}
