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

function CatalogCard({ item }: { item: PublicVendorPackage }) {
  const image = item.thumbnailUrl || "/images/packages/package-recommended.jpg";

  return (
    <article className="flex min-h-full flex-col overflow-hidden rounded-[6px] border border-[#d4dbe5] bg-white transition-colors hover:border-[#9daabd]">
      <Link
        href={`/packages/${encodeURIComponent(item.id)}`}
        className="relative block h-[200px] shrink-0 overflow-hidden bg-[#e6e9ee]"
        aria-label={`Lihat detail ${item.name}`}
      >
        <div
          role="img"
          aria-label={item.name}
          className="absolute inset-0 bg-cover bg-center transition-transform duration-300 hover:scale-[1.02]"
          style={{ backgroundImage: `url("${image.replace(/[\"\\]/g, "\\$&")}")` }}
        />
        <span className="absolute left-3 top-3 border border-white/80 bg-white px-3 py-1.5 text-[10px] font-semibold text-navy">
          {item.category}
        </span>
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="min-h-10 text-[15px] font-semibold leading-[1.4] text-navy">{item.name}</h2>
            <p className="mt-1 flex items-center gap-1.5 text-[10px] text-muted">
              <BriefcaseBusiness size={13} aria-hidden="true" />
              {item.vendorName}
            </p>
          </div>
          <span className="shrink-0 rounded-full bg-[#edf7ef] px-2.5 py-1 text-[9px] font-semibold text-[#397247]">
            Vendor terverifikasi
          </span>
        </div>
        <p className="mt-3 min-h-[37px] line-clamp-2 text-[11px] leading-[1.65] text-muted">
          {item.description}
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-[10px] text-muted">
          <span className="flex items-center gap-1.5">
            <MapPin size={13} aria-hidden="true" />
            {item.city || "Lokasi belum diatur"}
          </span>
          <span className="flex items-center gap-1.5">
            <Users size={13} aria-hidden="true" />
            Hingga {item.capacity.toLocaleString("id-ID")}
          </span>
        </div>
        <div className="mt-auto flex items-end justify-between gap-3 border-t border-[#e1e5eb] pt-4">
          <div>
            <p className="text-[9px] text-muted">Harga paket</p>
            <p className="mt-1 text-[17px] font-bold tracking-[-.03em] text-navy">
              {formatPrice(item.price)}
            </p>
          </div>
          <Link
            href={`/packages/${encodeURIComponent(item.id)}`}
            className="inline-flex min-h-10 shrink-0 items-center rounded-[4px] bg-navy px-4 text-[10px] font-semibold text-white transition-colors hover:bg-electric"
          >
            Lihat paket
          </Link>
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
      <section className="border-b border-[#e1e5eb] bg-white pb-8 pt-8 min-[621px]:pb-10 min-[621px]:pt-12">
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
          <p className="mt-3 max-w-[640px] text-[13px] leading-[1.75] text-muted">
            Jelajahi berbagai pilihan layanan dan paket acara yang dirancang
            sesuai kebutuhan, konsep, dan anggaran Anda.
          </p>
          {conceptTitle && (
            <p className="mt-3 inline-flex border border-[#d5e0f5] bg-[#f3f6fc] px-3 py-1.5 text-[10px] font-semibold text-electric">
              Konsep pilihan: {conceptTitle}
            </p>
          )}

          <div className="mt-7 grid gap-4 border border-[#d4dbe5] bg-[#f5f6f8] p-4 min-[901px]:grid-cols-[minmax(220px,.8fr)_minmax(0,2fr)] min-[901px]:items-center">
            <label className="grid gap-1.5 text-[10px] font-semibold text-navy">
              Cari paket
              <span className="relative">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"
                  aria-hidden="true"
                />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Cari paket, layanan, atau vendor"
                  className="h-11 w-full rounded-[10px] border border-line bg-white pl-10 pr-3 text-[11px] font-normal text-navy outline-none placeholder:text-[#989faa] focus:border-electric"
                />
              </span>
            </label>
            <button
              type="button"
              onClick={() => setFilterOpen(true)}
              className="flex h-11 items-center justify-center gap-2 border border-[#cbd3df] bg-white px-4 text-[11px] font-semibold text-navy min-[901px]:hidden"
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

      <section className="bg-[#f0f2f5] pb-16 pt-7 min-[621px]:pt-8">
        <Container>
          <div className="mb-6 flex gap-2 overflow-x-auto border-b border-[#d8dde5] pb-4">
            {categories.map((item) => (
              <button
                type="button"
                key={item}
                aria-pressed={category === item}
                onClick={() => setCategory(item)}
                className={`h-10 shrink-0 rounded-full border px-4 text-[11px] font-semibold transition ${
                  category === item
                    ? "border-navy bg-navy text-white"
                    : "border-[#cfd6e0] bg-white text-navy hover:border-navy"
                }`}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="mb-5 flex items-center justify-between gap-3">
            <p className="text-[12px] text-muted">
              Menampilkan <strong className="text-navy">{filtered.length}</strong> paket
            </p>
            <label className="relative">
              <span className="sr-only">Urutkan paket</span>
              <select
                value={sort}
                onChange={(event) => setSort(event.target.value)}
                className="h-10 appearance-none border border-[#cfd6e0] bg-white pl-3 pr-8 text-[10px] font-semibold text-navy outline-none"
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
            <div className="grid items-stretch gap-5 min-[621px]:grid-cols-2 min-[901px]:gap-6 min-[901px]:grid-cols-3">
              {Array.from({ length: 6 }, (_, index) => (
                <div key={index} className="overflow-hidden rounded-[6px] border border-[#d4dbe5] bg-white">
                  <div className="h-[200px] animate-pulse bg-[#e8ebf0]" />
                  <div className="space-y-3 p-5">
                    <div className="h-4 w-2/3 animate-pulse rounded bg-[#e8ebf0]" />
                    <div className="h-3 w-1/2 animate-pulse rounded bg-[#e8ebf0]" />
                    <div className="h-10 animate-pulse rounded bg-[#e8ebf0]" />
                  </div>
                </div>
              ))}
            </div>
          ) : filtered.length ? (
            <div className="grid items-stretch gap-5 min-[621px]:grid-cols-2 min-[901px]:gap-6 min-[901px]:grid-cols-3">
              {filtered.slice(0, visibleCount).map((item) => (
                <CatalogCard item={item} key={item.id} />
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

    </>
  );
}
