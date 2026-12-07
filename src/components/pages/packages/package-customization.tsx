"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowLeft, Minus, Plus, RotateCcw } from "lucide-react";
import { Container } from "../../site/ui";
import type { CatalogPackage } from "./catalog-data";

const baseComponents = [
  { id: "venue", name: "Venue", price: 24000000, included: true },
  { id: "catering", name: "Catering", price: 32000000, included: true },
  { id: "decoration", name: "Dekorasi", price: 18000000, included: true },
  { id: "documentation", name: "Dokumentasi", price: 12500000, included: true },
  { id: "entertainment", name: "Entertainment", price: 9500000, included: false },
];

function formatPrice(value: number) {
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(value);
}

export default function PackageCustomization({ item }: { item: CatalogPackage }) {
  const initial = useMemo(() => baseComponents.map((component) => ({ ...component, included: component.included })), []);
  const [components, setComponents] = useState(initial);
  const budget = 100000000;
  const total = components.filter((component) => component.included).reduce((sum, component) => sum + component.price, 0);
  const remaining = budget - total;

  function toggle(id: string) {
    setComponents((current) => current.map((component) => component.id === id ? { ...component, included: !component.included } : component));
  }

  return (
    <main className="min-h-screen bg-canvas">
      <Container className="py-6 min-[621px]:py-10">
        <nav className="mb-5 flex items-center gap-2 text-[10px] text-muted">
          <Link href={`/packages/${item.slug}`} className="flex items-center gap-1 hover:text-electric"><ArrowLeft size={13} />Detail Paket</Link>
          <span>/</span><span className="font-semibold text-navy">Kustomisasi</span>
        </nav>
        <div className="grid gap-6 min-[901px]:grid-cols-[1fr_340px]">
          <section>
            <h1 className="text-[28px] font-bold tracking-[-.04em] text-navy min-[621px]:text-[36px]">Sesuaikan paket acara</h1>
            <p className="mt-2 text-[12px] text-muted">{item.name} · {item.location}</p>
            <div className="mt-6 grid gap-3">
              {components.map((component) => (
                <article key={component.id} className="flex items-center justify-between gap-4 rounded-[14px] border border-line bg-white p-4">
                  <div>
                    <h2 className="text-[13px] font-semibold text-navy">{component.name}</h2>
                    <p className="mt-1 text-[10px] text-muted">{formatPrice(component.price)}</p>
                  </div>
                  <button type="button" onClick={() => toggle(component.id)} aria-pressed={component.included} className={`grid size-9 place-items-center rounded-[9px] ${component.included ? "bg-navy text-white" : "border border-line text-navy"}`}>
                    {component.included ? <Minus size={16} /> : <Plus size={16} />}
                  </button>
                </article>
              ))}
            </div>
          </section>
          <aside className="h-fit rounded-[16px] border border-line bg-white p-5 min-[901px]:sticky min-[901px]:top-24">
            <p className="text-[9px] font-bold uppercase tracking-[.12em] text-muted">Ringkasan biaya</p>
            <p className="mt-3 text-[24px] font-bold tracking-[-.04em] text-navy">{formatPrice(total)}</p>
            <div className="mt-4 grid gap-2 border-t border-line pt-4 text-[11px]">
              <div className="flex justify-between"><span className="text-muted">Anggaran</span><strong>{formatPrice(budget)}</strong></div>
              <div className={`flex justify-between ${remaining < 0 ? "text-[#9d3127]" : "text-electric"}`}><span>Sisa anggaran</span><strong>{formatPrice(remaining)}</strong></div>
            </div>
            {remaining < 0 && <p role="alert" className="mt-4 rounded-[9px] bg-[#fff0ef] p-3 text-[10px] text-[#9d3127]">Konfigurasi melebihi anggaran. Hapus komponen opsional sebelum melanjutkan.</p>}
            <button type="button" onClick={() => setComponents(initial)} className="mt-5 flex h-10 w-full items-center justify-center gap-2 rounded-[9px] border border-line text-[11px] font-semibold text-navy"><RotateCcw size={14} />Kembalikan konfigurasi</button>
            <Link href={`/packages/${item.slug}/booking`} className="mt-3 inline-flex h-11 w-full items-center justify-center rounded-[10px] bg-navy text-[11px] font-semibold text-white">Lanjut ke pemesanan</Link>
          </aside>
        </div>
      </Container>
    </main>
  );
}
