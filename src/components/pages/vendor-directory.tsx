"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { MapPin, Search, Star } from "lucide-react";
import SiteLayout from "../site/site-layout";
import { Container } from "../site/ui";
import { catalogPackages } from "./packages/catalog-data";

export function VendorDirectory() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Semua");
  const [location, setLocation] = useState("Semua");

  const vendors = useMemo(() => {
    const unique = new Map<string, (typeof catalogPackages)[number]>();
    for (const item of catalogPackages) {
      if (!unique.has(item.vendor)) unique.set(item.vendor, item);
    }
    return [...unique.values()];
  }, []);

  const filtered = vendors.filter((item) => {
    const matchesQuery =
      item.vendor.toLowerCase().includes(query.toLowerCase()) ||
      item.description?.toLowerCase().includes(query.toLowerCase());
    const matchesCategory = category === "Semua" || item.category === category;
    const matchesLocation = location === "Semua" || item.location === location;
    return matchesQuery && matchesCategory && matchesLocation;
  });

  const categories = ["Semua", ...Array.from(new Set(vendors.map((item) => item.category)))];
  const locations = ["Semua", ...Array.from(new Set(vendors.map((item) => item.location)))];

  return (
    <SiteLayout activeHref="/vendors">
      <main className="bg-canvas">
        <section className="border-b border-line bg-white py-10 min-[621px]:py-14">
          <Container>
            <p className="text-[10px] font-bold uppercase tracking-[.12em] text-electric">Direktori EOHub</p>
            <h1 className="mt-3 max-w-[700px] text-[32px] font-bold tracking-[-.04em] text-navy min-[621px]:text-[44px]">
              Temukan venue dan vendor untuk acara Anda
            </h1>
            <div className="mt-7 grid gap-3 rounded-[14px] border border-line bg-canvas p-3 min-[621px]:grid-cols-[1fr_180px_180px]">
              <label className="flex h-11 items-center gap-2 rounded-[9px] bg-white px-3 text-muted">
                <Search size={16} />
                <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Cari nama atau layanan" className="min-w-0 flex-1 text-[12px] outline-none" />
              </label>
              <select value={category} onChange={(event) => setCategory(event.target.value)} className="h-11 rounded-[9px] border border-line bg-white px-3 text-[11px] outline-none">
                {categories.map((item) => <option key={item}>{item}</option>)}
              </select>
              <select value={location} onChange={(event) => setLocation(event.target.value)} className="h-11 rounded-[9px] border border-line bg-white px-3 text-[11px] outline-none">
                {locations.map((item) => <option key={item}>{item}</option>)}
              </select>
            </div>
          </Container>
        </section>
        <Container className="py-8 min-[621px]:py-12">
          <div className="mb-5 flex items-center justify-between">
            <p className="text-[12px] text-muted">{filtered.length} penyedia ditemukan</p>
            <Link href="/vendors/join" className="text-[11px] font-semibold text-electric">Daftar sebagai vendor</Link>
          </div>
          {filtered.length ? (
            <div className="grid gap-5 min-[621px]:grid-cols-2 min-[901px]:grid-cols-3">
              {filtered.map((item) => (
                <article key={item.vendor} className="overflow-hidden rounded-[16px] border border-line bg-white">
                  <div className="relative h-[180px]">
                    <Image src={item.images[0]} alt={item.vendor} fill sizes="400px" className="object-cover" />
                  </div>
                  <div className="p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-[9px] font-bold uppercase tracking-[.12em] text-electric">{item.category}</p>
                        <h2 className="mt-1 text-[16px] font-semibold text-navy">{item.vendor}</h2>
                      </div>
                      <span className="flex items-center gap-1 text-[10px] text-navy"><Star size={13} fill="#F8BD45" className="text-gold" />{item.rating}</span>
                    </div>
                    <p className="mt-3 flex items-center gap-1 text-[10px] text-muted"><MapPin size={13} />{item.location}</p>
                    <p className="mt-3 line-clamp-2 text-[11px] leading-[1.7] text-muted">{item.vendorDescription}</p>
                    <Link href={`/vendors/${item.slug}`} className="mt-5 inline-flex h-10 w-full items-center justify-center rounded-[9px] border border-line text-[11px] font-semibold text-navy">Lihat detail</Link>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="rounded-[16px] border border-dashed border-line bg-white p-10 text-center">
              <h2 className="text-[16px] font-semibold text-navy">Tidak ada penyedia yang cocok</h2>
              <button type="button" onClick={() => { setQuery(""); setCategory("Semua"); setLocation("Semua"); }} className="mt-4 h-10 rounded-[9px] bg-navy px-4 text-[11px] font-semibold text-white">Reset pencarian</button>
            </div>
          )}
        </Container>
      </main>
    </SiteLayout>
  );
}
