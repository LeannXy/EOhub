"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Grid2X2, List, Search, X } from "lucide-react";
import { inspirations, type Inspiration } from "./data";
import { ActionLink, Container, SectionHeading } from "../../site/ui";

const popularSearches = [
  "Classic Navy",
  "Eco-Friendly Corporate",
  "Minimalist Loft",
  "Grand Ballroom Luxe",
];

type Filters = {
  query: string;
  category: string;
  style: string;
  tag: string;
};

export default function InspirationBrowser() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Wedding");
  const [style, setStyle] = useState("Modern");
  const [appliedFilters, setAppliedFilters] = useState<Filters | null>(null);
  const [view, setView] = useState<"grid" | "list">("grid");
  const [selected, setSelected] = useState<Inspiration | null>(null);
  const [favorites, setFavorites] = useState<string[]>([]);

  useEffect(() => {
    if (!selected) return;
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setSelected(null);
    }
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [selected]);

  const visibleInspirations = useMemo(() => {
    if (!appliedFilters) return inspirations;
    const search = appliedFilters.query.trim().toLowerCase();
    return inspirations.filter((item) => {
      const searchable = [
        item.title,
        item.category,
        item.city,
        item.style,
        ...item.tags,
      ]
        .join(" ")
        .toLowerCase();
      return (
        (!search || searchable.includes(search)) &&
        (!appliedFilters.category ||
          item.category === appliedFilters.category) &&
        (!appliedFilters.style || item.style === appliedFilters.style) &&
        (!appliedFilters.tag ||
          item.tags.some((tag) => tag.toLowerCase() === appliedFilters.tag))
      );
    });
  }, [appliedFilters]);

  function applyFilters(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAppliedFilters({
      query,
      category,
      style,
      tag: "",
    });
  }

  function selectPopularSearch(tag: string) {
    setQuery("");
    setAppliedFilters({
      query: "",
      category: "",
      style: "",
      tag: tag.toLowerCase(),
    });
  }

  function toggleFavorite(slug: string) {
    setFavorites((current) =>
      current.includes(slug)
        ? current.filter((favorite) => favorite !== slug)
        : [...current, slug],
    );
  }

  const gridClass =
    view === "grid"
      ? "grid-cols-1 sm:grid-cols-2 lg:auto-rows-[164px] lg:grid-cols-3"
      : "grid-cols-1";

  return (
    <>
      <section className="bg-canvas pb-12 pt-6 min-[621px]:pb-16 min-[621px]:pt-8">
        <Container>
          <form
            className="rounded-[18px] border border-line bg-white p-4 shadow-[0_12px_30px_rgb(0_10_36_/_8%)] min-[621px]:p-6"
            onSubmit={applyFilters}
          >
            <div className="grid gap-4 min-[768px]:grid-cols-[1.4fr_1fr_1fr_auto] min-[768px]:items-end">
              <label className="grid gap-2 text-[11px] font-medium text-muted">
                Cari Konsep
                <span className="relative">
                  <Search
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"
                    size={16}
                    aria-hidden="true"
                  />
                  <input
                    className="h-11 w-full rounded-[10px] border border-line bg-white pl-10 pr-3 text-xs text-navy outline-none transition focus:border-electric focus:ring-2 focus:ring-electric/15"
                    type="search"
                    placeholder="Contoh: Modern Garden Wedding"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                  />
                </span>
              </label>
              <label className="grid gap-2 text-[11px] font-medium text-muted">
                Kategori
                <select
                  className="h-11 rounded-[10px] border border-line bg-white px-3 text-xs text-navy outline-none transition focus:border-electric focus:ring-2 focus:ring-electric/15"
                  value={category}
                  onChange={(event) => setCategory(event.target.value)}
                >
                  <option value="">Semua kategori</option>
                  <option>Wedding</option>
                  <option>Corporate</option>
                  <option>Seminar</option>
                  <option>Exhibition</option>
                </select>
              </label>
              <label className="grid gap-2 text-[11px] font-medium text-muted">
                Gaya
                <select
                  className="h-11 rounded-[10px] border border-line bg-white px-3 text-xs text-navy outline-none transition focus:border-electric focus:ring-2 focus:ring-electric/15"
                  value={style}
                  onChange={(event) => setStyle(event.target.value)}
                >
                  <option value="">Semua gaya</option>
                  <option>Modern</option>
                  <option>Rustic</option>
                  <option>Elegant</option>
                  <option>Minimalist</option>
                </select>
              </label>
              <button
                className="inline-flex h-11 items-center justify-center rounded-[10px] bg-electric px-5 text-xs font-semibold text-white transition hover:bg-[#0047bd] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric"
                type="submit"
              >
                Terapkan Filter
              </button>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="mr-1 text-[10px] font-medium text-muted">
                Populer:
              </span>
              {popularSearches.map((tag) => (
                <button
                  className={`rounded-full px-3 py-1.5 text-[10px] transition ${appliedFilters?.tag === tag.toLowerCase() ? "bg-electric text-white" : "bg-[#f0f2f5] text-[#555d69] hover:bg-[#e4e9f2]"}`}
                  key={tag}
                  type="button"
                  onClick={() => selectPopularSearch(tag)}
                >
                  {tag}
                </button>
              ))}
            </div>
          </form>

          <div className="mb-5 mt-10 flex flex-wrap items-end justify-between gap-4 min-[621px]:mb-6 min-[621px]:mt-12">
            <SectionHeading
              title="Galeri Konsep Terkurasi"
              description="Jelajahi konsep yang telah direalisasikan bersama mitra EOHub."
            />
            <div className="flex items-center gap-2" aria-label="Tampilan galeri">
              <button
                className={`grid size-10 place-items-center rounded-full border transition ${view === "grid" ? "border-electric bg-electric text-white" : "border-line text-muted hover:border-electric hover:text-electric"}`}
                type="button"
                aria-label="Tampilan grid"
                aria-pressed={view === "grid"}
                onClick={() => setView("grid")}
              >
                <Grid2X2 size={17} aria-hidden="true" />
              </button>
              <button
                className={`grid size-10 place-items-center rounded-full border transition ${view === "list" ? "border-electric bg-electric text-white" : "border-line text-muted hover:border-electric hover:text-electric"}`}
                type="button"
                aria-label="Tampilan daftar"
                aria-pressed={view === "list"}
                onClick={() => setView("list")}
              >
                <List size={18} aria-hidden="true" />
              </button>
            </div>
          </div>

          {visibleInspirations.length ? (
            <div
              className={`grid gap-4 min-[621px]:gap-5 ${gridClass}`}
              aria-live="polite"
            >
              {visibleInspirations.map((item) => (
                <article
                  className={`group relative min-h-[260px] overflow-hidden rounded-[14px] bg-navy shadow-sm ${view === "grid" ? item.layout : ""} ${view === "grid" && item.layout.includes("col-span-2") ? "lg:min-h-[164px]" : ""} ${view === "list" ? "min-[621px]:min-h-[230px]" : ""}`}
                  key={item.slug}
                >
                  <Link
                    href={`/inspirasi/${item.articleSlug}`}
                    className="absolute inset-0"
                    aria-label={`Baca artikel terkait: ${item.title}`}
                  >
                    <Image
                      src={item.image}
                      alt={item.imageAlt}
                      fill
                      loading={
                        item.slug === "midnight-orchid-gala" ? "eager" : "lazy"
                      }
                      sizes={
                        view === "grid"
                          ? "(max-width: 620px) 100vw, (max-width: 900px) 50vw, 33vw"
                          : "(max-width: 620px) 100vw, 80vw"
                      }
                      className="object-cover transition duration-500 group-hover:scale-[1.03]"
                    />
                  </Link>
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy/90 via-navy/10 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-4 min-[621px]:p-5">
                    <div className="min-w-0">
                      <p className="mb-2 text-[10px] font-medium text-white/85">
                        {item.category} <span aria-hidden="true">•</span>{" "}
                        {item.city}
                      </p>
                      <h3 className="text-lg font-semibold leading-tight text-white">
                        {item.title}
                      </h3>
                    </div>
                    <button
                      className="shrink-0 rounded-[9px] bg-white px-3 py-2 text-[10px] font-semibold text-navy transition hover:bg-[#e9efff]"
                      type="button"
                      onClick={() => setSelected(item)}
                      aria-label={`Lihat konsep ${item.title}`}
                    >
                      Shop the Look
                    </button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="rounded-[16px] border border-dashed border-line bg-white px-5 py-12 text-center">
              <p className="text-sm font-semibold text-navy">
                Belum ada konsep yang cocok.
              </p>
              <p className="mt-2 text-xs text-muted">
                Coba kata kunci atau filter yang berbeda.
              </p>
              <button
                className="mt-4 text-xs font-semibold text-electric hover:underline"
                type="button"
                onClick={() => {
                  setQuery("");
                  setCategory("");
                  setStyle("");
                  setAppliedFilters(null);
                }}
              >
                Hapus filter
              </button>
            </div>
          )}

          <div className="mt-8 text-center">
            <ActionLink href="#moods" variant="outline">
              Lihat Lebih Banyak Inspirasi
            </ActionLink>
          </div>
        </Container>
      </section>

      {selected && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-navy/60 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSelected(null);
          }}
        >
          <section
            className="relative grid max-h-[90vh] w-full max-w-[860px] overflow-y-auto rounded-[20px] bg-white shadow-2xl min-[768px]:grid-cols-2"
            role="dialog"
            aria-modal="true"
            aria-labelledby="inspiration-dialog-title"
          >
            <button
              className="absolute right-3 top-3 z-10 grid size-10 place-items-center rounded-full bg-white/90 text-navy shadow-sm transition hover:bg-white"
              type="button"
              aria-label="Tutup detail konsep"
              onClick={() => setSelected(null)}
            >
              <X size={18} aria-hidden="true" />
            </button>
            <div className="relative min-h-[250px] min-[768px]:min-h-[460px]">
              <Image
                src="/images/inspirations/concept-detail.jpg"
                alt={selected.imageAlt}
                fill
                sizes="(max-width: 767px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
            <div className="flex flex-col p-6 min-[621px]:p-8">
              <p className="text-[10px] font-semibold uppercase tracking-[.13em] text-electric">
                {selected.category} · {selected.city}
              </p>
              <h2
                className="mt-3 text-[26px] font-semibold leading-tight tracking-[-.04em] text-navy"
                id="inspiration-dialog-title"
              >
                {selected.title}
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-muted">
                Konsep ini menggabungkan kemewahan modern dengan detail yang
                selaras untuk menciptakan suasana acara yang berkesan.
              </p>
              <h3 className="mb-3 mt-6 text-xs font-semibold text-navy">
                Komponen Utama
              </h3>
              <ul className="grid gap-2 text-xs text-muted">
                {["Tata ruang terkurasi", "Pencahayaan sesuai suasana", "Koordinasi vendor"].map(
                  (item) => (
                    <li className="flex items-center gap-2" key={item}>
                      <span className="size-1.5 rounded-full bg-electric" />
                      {item}
                    </li>
                  ),
                )}
              </ul>
              <div className="mt-auto grid gap-3 pt-8">
                <ActionLink
                  href={`/packages?concept=${encodeURIComponent(selected.slug)}`}
                  variant="blue"
                  className="w-full"
                >
                  Gunakan Konsep Ini
                </ActionLink>
                <button
                  className="min-h-11 rounded-[10px] border border-line px-4 text-xs font-semibold text-navy transition hover:border-electric hover:text-electric"
                  type="button"
                  aria-pressed={favorites.includes(selected.slug)}
                  onClick={() => toggleFavorite(selected.slug)}
                >
                  {favorites.includes(selected.slug)
                    ? "Tersimpan di Favorit"
                    : "Simpan ke Favorit"}
                </button>
              </div>
            </div>
          </section>
        </div>
      )}
    </>
  );
}
