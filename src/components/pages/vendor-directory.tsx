"use client";

import Link from "next/link";
import {
  ArrowDownAZ,
  ChevronDown,
  ChevronUp,
  MapPin,
  PackageCheck,
  Search,
  Store,
} from "lucide-react";
import { useMemo, useState } from "react";
import SiteLayout from "../site/site-layout";
import { Container } from "../site/ui";
import type { PublicBusinessDirectoryEntry } from "@/types/vendor-package";

type SortOption = "newest" | "products" | "name";

const sortOptions: { value: SortOption; label: string }[] = [
  { value: "newest", label: "Terbaru" },
  { value: "products", label: "Paket terbanyak" },
  { value: "name", label: "Nama A–Z" },
];

function formatProductCount(count: number) {
  return `${count} produk`;
}

function BusinessCard({
  business,
}: {
  business: PublicBusinessDirectoryEntry;
}) {
  const firstProduct = business.products[0];
  const image =
    firstProduct?.thumbnailUrl ||
    firstProduct?.supportingImageUrls[0] ||
    null;

  return (
    <article className="flex min-h-full flex-col overflow-hidden rounded-[16px] border border-[#d4dbe5] bg-white shadow-[0_6px_20px_rgb(0_10_36_/_6%)] transition-[border-color,box-shadow,transform] hover:-translate-y-0.5 hover:border-[#9daabd] hover:shadow-[0_14px_30px_rgb(0_10_36_/_10%)]">
      <Link
        href={`/vendors/${encodeURIComponent(business.username)}`}
        className="relative block h-[200px] shrink-0 overflow-hidden bg-[#e6e9ee]"
        aria-label={`Lihat profil ${business.businessName}`}
      >
        {image ? (
          <div
            role="img"
            aria-label={firstProduct?.name || business.businessName}
            className="absolute inset-0 bg-cover bg-center transition-transform duration-300 hover:scale-[1.02]"
            style={{
              backgroundImage: `url("${image.replace(/[\"\\]/g, "\\$&")}")`,
            }}
          />
        ) : (
          <div className="absolute inset-0 grid place-items-center text-[#9ba5b4]">
            <PackageCheck size={34} strokeWidth={1.4} aria-hidden="true" />
          </div>
        )}
        <span className="absolute left-3 top-3 border border-white/80 bg-white px-3 py-1.5 text-[10px] font-semibold text-navy">
          {business.category}
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="truncate text-[15px] font-semibold text-navy">
              {business.businessName}
            </h2>
            <p className="mt-1 text-[10px] text-muted">@{business.username}</p>
          </div>
          <span className="shrink-0 rounded-full bg-[#edf7ef] px-2.5 py-1 text-[9px] font-semibold text-[#397247]">
            {business.accountType === "PARTNER" ? "Partner" : "Vendor"} terverifikasi
          </span>
        </div>

        <p className="mt-3 min-h-[37px] line-clamp-2 text-[11px] leading-[1.65] text-muted">
          {business.description?.trim() ||
            "Lihat paket dan layanan yang tersedia dari usaha ini."}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-[10px] text-muted">
          <span className="flex items-center gap-1.5">
            <MapPin size={13} aria-hidden="true" />
            {business.city || "Lokasi belum diatur"}
          </span>
          <span className="flex items-center gap-1.5">
            <PackageCheck size={13} aria-hidden="true" />
            {formatProductCount(business.productCount)}
          </span>
        </div>

        <div className="mt-4 min-h-9 border-t border-[#e1e5eb] pt-3">
          <p className="truncate text-[10px] text-muted">
            {business.products.map((product) => product.name).join(" · ")}
            {business.productCount > business.products.length &&
              ` · +${business.productCount - business.products.length} lainnya`}
          </p>
        </div>

        <Link
          href={`/vendors/${encodeURIComponent(business.username)}`}
          className="mt-auto inline-flex min-h-10 items-center justify-center rounded-[9px] bg-navy px-4 text-[10px] font-semibold text-white transition-colors hover:bg-electric"
        >
          Lihat profil &amp; produk
        </Link>
      </div>
    </article>
  );
}

export function VendorDirectory({
  businesses,
}: {
  businesses: PublicBusinessDirectoryEntry[];
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Semua");
  const [location, setLocation] = useState("Semua");
  const [accountType, setAccountType] = useState("Semua");
  const [sort, setSort] = useState<SortOption>("newest");
  const [sortOpen, setSortOpen] = useState(false);
  const [filtersExpanded, setFiltersExpanded] = useState(false);

  const categories = useMemo(
    () =>
      [...new Set(businesses.map((business) => business.category))]
        .filter(Boolean)
        .sort((a, b) => a.localeCompare(b, "id")),
    [businesses],
  );
  const locations = useMemo(
    () =>
      [...new Set(businesses.map((business) => business.city).filter(
        (city): city is string => Boolean(city),
      ))].sort((a, b) => a.localeCompare(b, "id")),
    [businesses],
  );

  const filtered = useMemo(() => {
    const searchTerm = query.trim().toLocaleLowerCase("id-ID");
    const results = businesses.filter((business) => {
      const searchableText = [
        business.businessName,
        business.username,
        business.category,
        business.city || "",
        business.description || "",
        ...business.products.map((product) => product.name),
      ]
        .join(" ")
        .toLocaleLowerCase("id-ID");

      return (
        (!searchTerm || searchableText.includes(searchTerm)) &&
        (category === "Semua" || business.category === category) &&
        (location === "Semua" || business.city === location) &&
        (accountType === "Semua" || business.accountType === accountType)
      );
    });

    if (sort === "name") {
      results.sort((a, b) =>
        a.businessName.localeCompare(b.businessName, "id"),
      );
    } else if (sort === "products") {
      results.sort(
        (a, b) =>
          b.productCount - a.productCount ||
          a.businessName.localeCompare(b.businessName, "id"),
      );
    }

    return results;
  }, [accountType, businesses, category, location, query, sort]);

  function resetFilters() {
    setQuery("");
    setCategory("Semua");
    setLocation("Semua");
    setAccountType("Semua");
    setSort("newest");
    setSortOpen(false);
  }

  return (
    <SiteLayout activeHref="/vendors">
      <main className="bg-canvas">
        <section className="bg-canvas pb-6 pt-9 min-[621px]:pb-8 min-[621px]:pt-12">
          <Container>
            <h1 className="text-[clamp(30px,5vw,46px)] font-bold leading-[1.14] tracking-[-.05em] text-navy">
              Vendor &amp; Partner Terverifikasi
            </h1>
            <p className="mt-3 max-w-[680px] text-[13px] leading-[1.7] text-muted min-[621px]:text-sm">
              Temukan mitra acara berdasarkan kategori, lokasi, dan layanan
              yang Anda butuhkan.
            </p>
          </Container>
        </section>
        <section
          aria-label="Pencarian dan filter Vendor & Partner"
          className="border-y border-[#e4e8ee] bg-white/95 shadow-[0_4px_14px_rgb(0_10_36_/_4%)]"
        >
          <Container>
            <div className="py-2">
              <div className="flex items-center gap-2">
                <label className="relative min-w-0 flex-1">
                  <span className="sr-only">Cari vendor, partner, atau produk</span>
                  <Search
                    size={16}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"
                    aria-hidden="true"
                  />
                  <input
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Cari nama usaha, produk, atau layanan"
                    className="h-9 w-full rounded-[9px] border border-line bg-white pl-9 pr-3 text-[11px] text-navy outline-none placeholder:text-[#989faa] focus:border-electric"
                  />
                </label>

                <div className="relative shrink-0">
                  <button
                    type="button"
                    aria-expanded={sortOpen}
                    aria-controls="business-directory-sort"
                    onClick={() => setSortOpen((open) => !open)}
                    className="inline-flex h-9 items-center justify-center gap-1.5 rounded-[9px] border border-[#cbd3df] bg-white px-2.5 text-[10px] font-semibold text-navy transition-colors hover:border-navy min-[621px]:px-3 min-[621px]:text-[11px]"
                  >
                    <ArrowDownAZ size={14} aria-hidden="true" />
                    <span className="hidden min-[621px]:inline">Urutkan</span>
                    <ChevronDown size={13} aria-hidden="true" />
                  </button>
                  {sortOpen && (
                    <div
                      id="business-directory-sort"
                      className="absolute right-0 top-[calc(100%+6px)] z-20 min-w-44 rounded-[9px] border border-line bg-white p-1.5 shadow-[0_8px_24px_rgb(0_10_36_/_12%)]"
                    >
                      {sortOptions.map((option) => (
                        <button
                          key={option.value}
                          type="button"
                          aria-pressed={sort === option.value}
                          onClick={() => {
                            setSort(option.value);
                            setSortOpen(false);
                          }}
                          className={`block w-full rounded-[6px] px-3 py-2 text-left text-[11px] ${
                            sort === option.value
                              ? "bg-[#f0f3f8] font-semibold text-navy"
                              : "text-muted hover:bg-[#f7f8fa] hover:text-navy"
                          }`}
                        >
                          {option.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  aria-expanded={filtersExpanded}
                  aria-controls="business-directory-filters"
                  onClick={() => setFiltersExpanded((expanded) => !expanded)}
                  className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-[9px] border border-[#cbd3df] bg-white px-2.5 text-[10px] font-semibold text-navy transition-colors hover:border-navy min-[621px]:px-3 min-[621px]:text-[11px]"
                >
                  {filtersExpanded ? "Tutup filter" : "Filter"}
                  {filtersExpanded ? (
                    <ChevronUp size={15} aria-hidden="true" />
                  ) : (
                    <ChevronDown size={15} aria-hidden="true" />
                  )}
                </button>
              </div>

              {filtersExpanded && (
                <div
                  id="business-directory-filters"
                  className="mt-3 border-t border-[#e1e5eb] pt-3"
                >
                  <div className="grid gap-2 min-[621px]:grid-cols-3">
                    <label className="grid gap-1 text-[9px] font-semibold text-navy">
                      Kategori
                      <select
                        value={category}
                        onChange={(event) => setCategory(event.target.value)}
                        className="h-9 rounded-[9px] border border-[#cbd3df] bg-white px-2.5 text-[10px] font-medium outline-none focus:border-electric"
                      >
                        <option value="Semua">Semua kategori</option>
                        {categories.map((item) => (
                          <option key={item} value={item}>
                            {item}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="grid gap-1 text-[9px] font-semibold text-navy">
                      Lokasi
                      <select
                        value={location}
                        onChange={(event) => setLocation(event.target.value)}
                        className="h-9 rounded-[9px] border border-[#cbd3df] bg-white px-2.5 text-[10px] font-medium outline-none focus:border-electric"
                      >
                        <option value="Semua">Semua lokasi</option>
                        {locations.map((item) => (
                          <option key={item} value={item}>
                            {item}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="grid gap-1 text-[9px] font-semibold text-navy">
                      Jenis akun
                      <select
                        value={accountType}
                        onChange={(event) => setAccountType(event.target.value)}
                        className="h-9 rounded-[9px] border border-[#cbd3df] bg-white px-2.5 text-[10px] font-medium outline-none focus:border-electric"
                      >
                        <option value="Semua">Vendor &amp; Partner</option>
                        <option value="VENDOR">Vendor</option>
                        <option value="PARTNER">Partner</option>
                      </select>
                    </label>
                  </div>
                  <div className="mt-3 flex justify-end">
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="text-[10px] font-semibold text-electric hover:underline"
                    >
                      Reset pencarian dan filter
                    </button>
                  </div>
                </div>
              )}
            </div>
          </Container>
        </section>

        <Container className="py-7 min-[621px]:py-10">

          {filtered.length > 0 ? (
            <div className="grid items-stretch gap-5 min-[621px]:grid-cols-2 min-[901px]:grid-cols-3 min-[901px]:gap-6">
              {filtered.map((business) => (
                <BusinessCard key={business.username} business={business} />
              ))}
            </div>
          ) : (
            <div className="rounded-[16px] border border-dashed border-line bg-white px-6 py-12 text-center">
              <Store
                size={28}
                className="mx-auto mb-3 text-[#75777e]"
                aria-hidden="true"
              />
              <h2 className="text-[16px] font-semibold text-navy">
                {businesses.length === 0
                  ? "Belum ada Vendor & Partner yang tersedia"
                  : "Tidak ada usaha yang cocok"}
              </h2>
              <p className="mt-1 text-[11px] text-muted">
                {businesses.length === 0
                  ? "Profil akan tampil setelah terverifikasi dan memiliki produk aktif."
                  : "Coba ubah kata kunci atau filter yang dipilih."}
              </p>
              {businesses.length > 0 && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-4 h-9 rounded-[9px] bg-navy px-4 text-[10px] font-semibold text-white transition-colors hover:bg-electric"
                >
                  Reset pencarian
                </button>
              )}
            </div>
          )}
        </Container>
      </main>
    </SiteLayout>
  );
}
