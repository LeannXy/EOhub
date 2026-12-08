"use client";

import Link from "next/link";
import {
  BriefcaseBusiness,
  ChevronDown,
  MapPin,
  PackageCheck,
  Search,
  SlidersHorizontal,
  Users,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Container } from "../../site/ui";
import type { PublicVendorPackage } from "@/types/vendor-package";

function formatPrice(price: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(price);
}

function CatalogCard({
  item,
  onSelect,
}: {
  item: PublicVendorPackage;
  onSelect: (item: PublicVendorPackage) => void;
}) {
  const image = item.thumbnailUrl || "/images/packages/package-recommended.jpg";

  return (
    <article className="overflow-hidden rounded-[16px] border border-line bg-white transition-shadow hover:shadow-[0_12px_30px_rgb(0_10_36_/_9%)]">
      <button
        type="button"
        onClick={() => onSelect(item)}
        className="relative block h-[190px] w-full overflow-hidden bg-canvas text-left"
        aria-label={`Lihat detail ${item.name}`}
      >
        {/* URLs berasal dari field thumbnail paket yang disimpan pada database. */}
        <div
          role="img"
          aria-label={item.name}
          className="absolute inset-0 bg-cover bg-center transition-transform duration-300 hover:scale-[1.02]"
          style={{ backgroundImage: `url("${image.replace(/[\"\\]/g, "\\$&")}")` }}
        />
        <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1.5 text-[9px] font-semibold text-navy">
          {item.category}
        </span>
      </button>
      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-[15px] font-semibold text-navy">{item.name}</h2>
            <p className="mt-1 flex items-center gap-1.5 text-[10px] text-muted">
              <BriefcaseBusiness size={13} aria-hidden="true" />
              {item.vendorName}
            </p>
          </div>
          <span className="shrink-0 rounded-full bg-[#edf7ef] px-2.5 py-1 text-[9px] font-semibold text-[#397247]">
            Vendor terverifikasi
          </span>
        </div>
        <p className="mt-3 line-clamp-2 text-[11px] leading-[1.65] text-muted">
          {item.description}
        </p>
        <div className="mt-4 flex items-center gap-4 text-[10px] text-muted">
          <span className="flex items-center gap-1.5">
            <MapPin size={13} aria-hidden="true" />
            {item.city || "Lokasi belum diatur"}
          </span>
          <span className="flex items-center gap-1.5">
            <Users size={13} aria-hidden="true" />
            Hingga {item.capacity.toLocaleString("id-ID")}
          </span>
        </div>
        <div className="mt-5 flex items-end justify-between gap-3 border-t border-line pt-4">
          <div>
            <p className="text-[9px] text-muted">Harga paket</p>
            <p className="mt-1 text-[17px] font-bold tracking-[-.03em] text-navy">
              {formatPrice(item.price)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onSelect(item)}
            className="inline-flex min-h-10 items-center rounded-[9px] bg-navy px-4 text-[10px] font-semibold text-white transition hover:bg-electric"
          >
            Lihat paket
          </button>
        </div>
      </div>
    </article>
  );
}

export default function CatalogBrowser({
  packages,
  conceptTitle,
  loading = false,
}: {
  packages: PublicVendorPackage[];
  conceptTitle?: string;
  loading?: boolean;
}) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("Semua");
  const [location, setLocation] = useState("Semua");
  const [price, setPrice] = useState("Semua");
  const [guests, setGuests] = useState("Semua");
  const [sort, setSort] = useState("recommended");
  const [visibleCount, setVisibleCount] = useState(6);
  const [filterOpen, setFilterOpen] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState<PublicVendorPackage | null>(null);

  const categories = useMemo(
    () => ["Semua", ...new Set(packages.map((item) => item.category).filter(Boolean))],
    [packages],
  );
  const locations = useMemo(
    () => [...new Set(packages.map((item) => item.city).filter((city): city is string => Boolean(city)))].sort(),
    [packages],
  );

  const filtered = useMemo(() => {
    const query = search.toLowerCase().trim();
    let result = packages.filter((item) => {
      const matchesSearch =
        !query ||
        item.name.toLowerCase().includes(query) ||
        item.vendorName.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query) ||
        item.contents.some((content) => content.toLowerCase().includes(query));
      const matchesCategory =
        category === "Semua" || item.category === category;
      const matchesLocation = location === "Semua" || item.city === location;
      const matchesGuests =
        guests === "Semua" ||
        (guests === "1-200" && item.capacity <= 200) ||
        (guests === "201-500" && item.capacity >= 201 && item.capacity <= 500) ||
        (guests === "500+" && item.capacity > 500);
      const matchesPrice =
        price === "Semua" ||
        (price === "under50" && item.price < 50000000) ||
        (price === "50-100" &&
          item.price >= 50000000 &&
          item.price <= 100000000) ||
        (price === "over100" && item.price > 100000000);
      return matchesSearch && matchesCategory && matchesLocation && matchesGuests && matchesPrice;
    });

    if (sort === "low") result = [...result].sort((a, b) => a.price - b.price);
    if (sort === "high")
      result = [...result].sort((a, b) => b.price - a.price);
    if (sort === "newest") {
      result = [...result].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
    }
    return result;
  }, [category, guests, location, packages, price, search, sort]);

  function reset() {
    setSearch("");
    setCategory("Semua");
    setLocation("Semua");
    setPrice("Semua");
    setGuests("Semua");
    setSort("recommended");
    setVisibleCount(6);
    setFilterOpen(false);
  }

  const filterFields = (
    <div className="grid gap-3 min-[621px]:grid-cols-2 min-[901px]:grid-cols-3">
      <label className="grid gap-1.5 text-[10px] font-semibold text-navy">
        Lokasi
        <span className="relative">
          <select
            value={location}
            onChange={(event) => setLocation(event.target.value)}
            className="h-11 w-full appearance-none rounded-[10px] border border-line bg-white px-3 pr-8 text-[11px] font-normal text-navy outline-none focus:border-electric"
          >
            <option value="Semua">Semua lokasi</option>
            {locations.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
          <ChevronDown
            size={14}
            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted"
          />
        </span>
      </label>
      <label className="grid gap-1.5 text-[10px] font-semibold text-navy">
        Rentang harga
        <span className="relative">
          <select
            value={price}
            onChange={(event) => setPrice(event.target.value)}
            className="h-11 w-full appearance-none rounded-[10px] border border-line bg-white px-3 pr-8 text-[11px] font-normal text-navy outline-none focus:border-electric"
          >
            <option value="Semua">Semua</option>
            <option value="under50">Di bawah Rp50 juta</option>
            <option value="50-100">Rp50–100 juta</option>
            <option value="over100">Di atas Rp100 juta</option>
          </select>
          <ChevronDown
            size={14}
            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted"
          />
        </span>
      </label>
      <label className="grid gap-1.5 text-[10px] font-semibold text-navy">
        Jumlah tamu
        <span className="relative">
          <select
            value={guests}
            onChange={(event) => setGuests(event.target.value)}
            className="h-11 w-full appearance-none rounded-[10px] border border-line bg-white px-3 pr-8 text-[11px] font-normal text-navy outline-none focus:border-electric"
          >
            <option value="Semua">Semua</option>
            <option value="1-200">Hingga 200</option>
            <option value="201-500">201–500</option>
            <option value="500+">Lebih dari 500</option>
          </select>
          <ChevronDown
            size={14}
            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted"
          />
        </span>
      </label>
    </div>
  );

  return (
    <>
      <section className="bg-canvas pb-6 pt-9 min-[621px]:pt-12">
        <Container>
          <nav aria-label="Breadcrumb" className="mb-4 text-[10px] text-muted">
            <Link href="/" className="hover:text-electric">
              Beranda
            </Link>{" "}
            / <span className="font-semibold text-navy">Paket Acara</span>
          </nav>
          <h1 className="max-w-[700px] text-[clamp(32px,5vw,48px)] font-bold leading-[1.12] tracking-[-.05em] text-navy">
            Temukan Paket Acara yang Tepat
          </h1>
          <p className="mt-3 max-w-[680px] text-[13px] leading-[1.75] text-muted">
            Jelajahi berbagai pilihan layanan dan paket acara yang dirancang
            sesuai kebutuhan, konsep, dan anggaran Anda.
          </p>
          {conceptTitle && (
            <p className="mt-3 inline-flex rounded-full bg-[#eaf0ff] px-3 py-1.5 text-[10px] font-semibold text-electric">
              Konsep pilihan: {conceptTitle}
            </p>
          )}

          <div className="mt-7 grid gap-3 rounded-[14px] border border-line bg-white p-3 shadow-[0_8px_24px_rgb(0_10_36_/_5%)] min-[901px]:grid-cols-[1fr_auto]">
            <label className="relative">
              <span className="sr-only">Cari paket acara</span>
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"
                aria-hidden="true"
              />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Cari paket, layanan, atau vendor"
                className="h-11 w-full rounded-[10px] border border-line bg-canvas pl-10 pr-4 text-[12px] text-navy outline-none placeholder:text-[#989faa] focus:border-electric"
              />
            </label>
            <button
              type="button"
              onClick={() => setFilterOpen(true)}
              className="flex h-11 items-center justify-center gap-2 rounded-[10px] border border-line px-4 text-[11px] font-semibold text-navy min-[901px]:hidden"
            >
              <SlidersHorizontal size={15} aria-hidden="true" />
              Filter
            </button>
            <div className="hidden min-[901px]:block">
              {filterFields}
            </div>
          </div>
        </Container>
      </section>

      <section className="bg-canvas pb-14 pt-5">
        <Container>
          <div className="mb-5 flex gap-2 overflow-x-auto pb-1">
            {categories.map((item) => (
              <button
                type="button"
                key={item}
                aria-pressed={category === item}
                onClick={() => setCategory(item)}
                className={`h-10 shrink-0 rounded-full border px-4 text-[11px] font-semibold transition ${
                  category === item
                    ? "border-navy bg-navy text-white"
                    : "border-line bg-white text-navy hover:border-navy"
                }`}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="mb-5 flex items-center justify-between gap-3">
            <p className="text-[11px] text-muted">
              <strong className="text-navy">{filtered.length}</strong> paket
              ditemukan
            </p>
            <label className="relative">
              <span className="sr-only">Urutkan paket</span>
              <select
                value={sort}
                onChange={(event) => setSort(event.target.value)}
                className="h-10 appearance-none rounded-[9px] border border-line bg-white pl-3 pr-8 text-[10px] font-semibold text-navy outline-none"
              >
                <option value="recommended">Rekomendasi</option>
                <option value="low">Harga terendah</option>
                <option value="high">Harga tertinggi</option>
                <option value="newest">Terbaru</option>
              </select>
              <ChevronDown
                size={13}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted"
              />
            </label>
          </div>

          {loading ? (
            <div className="grid gap-5 min-[621px]:grid-cols-2 min-[901px]:grid-cols-3">
              {Array.from({ length: 6 }, (_, index) => (
                <div key={index} className="overflow-hidden rounded-[16px] border border-line bg-white">
                  <div className="h-[190px] animate-pulse bg-[#e8ebf0]" />
                  <div className="space-y-3 p-5">
                    <div className="h-4 w-2/3 animate-pulse rounded bg-[#e8ebf0]" />
                    <div className="h-3 w-1/2 animate-pulse rounded bg-[#e8ebf0]" />
                    <div className="h-10 animate-pulse rounded bg-[#e8ebf0]" />
                  </div>
                </div>
              ))}
            </div>
          ) : filtered.length ? (
            <div className="grid gap-5 min-[621px]:grid-cols-2 min-[901px]:grid-cols-3">
              {filtered.slice(0, visibleCount).map((item) => (
                <CatalogCard
                  item={item}
                  key={item.id}
                  onSelect={setSelectedPackage}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-[16px] border border-dashed border-[#cbd1db] bg-white px-5 py-14 text-center">
              <PackageCheck size={26} className="mx-auto text-muted" aria-hidden="true" />
              <h2 className="mt-3 text-[16px] font-semibold text-navy">
                {packages.length === 0 ? "Belum ada paket tersedia" : "Paket tidak ditemukan"}
              </h2>
              <p className="mt-2 text-[11px] text-muted">
                {packages.length === 0
                  ? "Paket dari vendor yang sudah terverifikasi akan tampil di sini."
                  : "Coba ubah kata pencarian atau kurangi filter."}
              </p>
              {packages.length > 0 && (
                <button
                  type="button"
                  onClick={reset}
                  className="mt-5 h-10 rounded-[9px] bg-navy px-4 text-[11px] font-semibold text-white"
                >
                  Reset filter
                </button>
              )}
            </div>
          )}

          {visibleCount < filtered.length && (
            <div className="mt-8 text-center">
              <button
                type="button"
                onClick={() => setVisibleCount((count) => count + 3)}
                className="h-11 rounded-[10px] border border-line bg-white px-5 text-[11px] font-semibold text-navy hover:border-navy"
              >
                Muat lebih banyak
              </button>
            </div>
          )}
        </Container>
      </section>

      {filterOpen && (
        <div className="fixed inset-0 z-50 flex items-end bg-navy/40 min-[901px]:hidden">
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Filter paket"
            className="max-h-[82dvh] w-full overflow-y-auto rounded-t-[20px] bg-white px-5 pb-6 pt-4"
          >
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-[15px] font-semibold text-navy">Filter paket</h2>
              <button
                type="button"
                onClick={() => setFilterOpen(false)}
                className="grid size-9 place-items-center rounded-full bg-canvas"
                aria-label="Tutup filter"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>
            {filterFields}
            <div className="mt-5 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={reset}
                className="h-11 rounded-[10px] border border-line text-[12px] font-semibold"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={() => setFilterOpen(false)}
                className="h-11 rounded-[10px] bg-navy text-[12px] font-semibold text-white"
              >
                Tampilkan {filtered.length}
              </button>
            </div>
          </div>
        </div>
      )}

      {selectedPackage && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-navy/55 p-4"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSelectedPackage(null);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="catalog-package-title"
            className="max-h-[90dvh] w-full max-w-[640px] overflow-y-auto rounded-[18px] bg-white shadow-2xl"
          >
            <div className="relative h-[220px] bg-canvas sm:h-[280px]">
              <div
                role="img"
                aria-label={selectedPackage.name}
                className="absolute inset-0 bg-cover bg-center"
                style={{ backgroundImage: `url("${(selectedPackage.thumbnailUrl || "/images/packages/package-recommended.jpg").replace(/["\\]/g, "\\$&")}")` }}
              />
              <button
                type="button"
                onClick={() => setSelectedPackage(null)}
                className="absolute right-3 top-3 grid size-10 place-items-center rounded-full bg-white/95 text-navy shadow"
                aria-label="Tutup detail paket"
              >
                <X size={18} aria-hidden="true" />
              </button>
              <span className="absolute bottom-3 left-3 rounded-full bg-white/95 px-3 py-1.5 text-[10px] font-semibold text-navy">
                {selectedPackage.category}
              </span>
            </div>
            <div className="p-5 sm:p-7">
              <p className="flex items-center gap-2 text-[11px] text-muted">
                <BriefcaseBusiness size={14} aria-hidden="true" />
                {selectedPackage.vendorName}
              </p>
              <h2 id="catalog-package-title" className="mt-2 text-[22px] font-bold tracking-[-.03em] text-navy">
                {selectedPackage.name}
              </h2>
              <p className="mt-2 text-[12px] leading-relaxed text-muted">
                {selectedPackage.description || "Vendor belum menambahkan deskripsi paket."}
              </p>
              <div className="mt-5 grid gap-3 rounded-[12px] bg-canvas p-4 text-[11px] sm:grid-cols-3">
                <p><span className="block text-[9px] text-muted">Harga paket</span><strong className="mt-1 block">{formatPrice(selectedPackage.price)}</strong></p>
                <p><span className="block text-[9px] text-muted">Kapasitas</span><strong className="mt-1 block">Hingga {selectedPackage.capacity.toLocaleString("id-ID")} tamu</strong></p>
                <p><span className="block text-[9px] text-muted">Lokasi vendor</span><strong className="mt-1 block">{selectedPackage.city || "Belum diatur"}</strong></p>
              </div>
              {selectedPackage.contents.length > 0 && (
                <div className="mt-5">
                  <h3 className="text-[12px] font-bold">Isi paket</h3>
                  <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                    {selectedPackage.contents.map((content, index) => (
                      <li key={`${content}-${index}`} className="flex items-start gap-2 rounded-[9px] border border-line px-3 py-2.5 text-[10px] text-muted">
                        <PackageCheck size={14} className="mt-0.5 shrink-0 text-electric" aria-hidden="true" />
                        {content}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {selectedPackage.supportingImageUrls.length > 0 && (
                <div className="mt-5">
                  <h3 className="text-[12px] font-bold">Foto pendukung</h3>
                  <div className="mt-3 grid grid-cols-3 gap-2">
                    {selectedPackage.supportingImageUrls.map((image, index) => (
                      <div key={`${image}-${index}`} role="img" aria-label={`Foto pendukung ${index + 1}`} className="h-24 rounded-[9px] bg-cover bg-center" style={{ backgroundImage: `url("${image.replace(/["\\]/g, "\\$&")}")` }} />
                    ))}
                  </div>
                </div>
              )}
            </div>
          </section>
        </div>
      )}
    </>
  );
}
