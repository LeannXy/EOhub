"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Search,
  TrendingUp,
  UserRound,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Container } from "../../site/ui";
import SiteLayout from "../../site/site-layout";
import { articles, articleCategories } from "./data";

const ARTICLES_PER_PAGE = 3;

export default function ContentHub() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<(typeof articleCategories)[number]>(
    "Semua",
  );
  const [currentPage, setCurrentPage] = useState(1);

  const filtered = useMemo(() => {
    const query = search.toLowerCase().trim();
    return articles.filter((article) => {
      const matchesCategory =
        category === "Semua" || article.category === category;
      const matchesSearch =
        !query ||
        article.title.toLowerCase().includes(query) ||
        article.excerpt.toLowerCase().includes(query) ||
        article.category.toLowerCase().includes(query) ||
        article.tags.some((tag) => tag.toLowerCase().includes(query));
      return matchesCategory && matchesSearch;
    });
  }, [category, search]);

  const featured =
    articles.find((article) => article.featured) ?? articles[0];
  const trending = articles.filter((article) => article.trending);
  const totalPages = Math.ceil(filtered.length / ARTICLES_PER_PAGE);
  const pageStart = (currentPage - 1) * ARTICLES_PER_PAGE;
  const visibleArticles = filtered.slice(
    pageStart,
    pageStart + ARTICLES_PER_PAGE,
  );
  const firstVisibleArticle = filtered.length ? pageStart + 1 : 0;
  const lastVisibleArticle = Math.min(
    pageStart + ARTICLES_PER_PAGE,
    filtered.length,
  );

  return (
    <SiteLayout activeHref="/inspirasi">
      <main>
        <section className="bg-canvas py-9 min-[621px]:py-12">
          <Container>
            <div className="flex flex-col gap-5 min-[901px]:flex-row min-[901px]:items-end min-[901px]:justify-between">
              <div>
                <h1 className="text-[clamp(32px,5vw,46px)] font-bold leading-[1.12] tracking-tighter text-navy">
                  Event Guide &amp; Inspirasi
                </h1>
                <p className="mt-3 max-w-155 text-[13px] leading-[1.75] text-muted">
                  Temukan inspirasi, panduan praktis, dan informasi seputar
                  perencanaan acara untuk membantu setiap momen berjalan lebih
                  baik.
                </p>
              </div>
              <label className="relative block w-full min-[901px]:w-[320px]">
                <span className="sr-only">Cari artikel</span>
                <Search
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
                  aria-hidden="true"
                />
                <input
                  value={search}
                  onChange={(event) => {
                    setSearch(event.target.value);
                    setCurrentPage(1);
                  }}
                  placeholder="Cari artikel, panduan, atau tips"
                  className="h-11 w-full rounded-[10px] border border-line bg-white pl-10 pr-4 text-[12px] text-navy outline-none placeholder:text-[#949ba7] focus:border-electric"
                />
              </label>
            </div>

            <div className="mt-7 flex gap-2 overflow-x-auto pb-2">
              {articleCategories.map((item) => (
                <button
                  type="button"
                  key={item}
                  aria-pressed={category === item}
                  onClick={() => {
                    setCategory(item);
                    setCurrentPage(1);
                  }}
                  className={`h-9 shrink-0 rounded-[6px] border px-3 text-[10px] font-semibold transition-colors ${
                    category === item
                      ? "border-navy bg-navy text-white"
                      : "border-[#cbd3df] bg-white text-navy hover:border-navy"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>

            {!search && category === "Semua" && (
              <div className="mt-5 grid gap-4 min-[901px]:grid-cols-[1.8fr_.7fr]">
                <Link
                  href={`/inspirasi/${featured.slug}`}
                  className="group relative min-h-90 overflow-hidden rounded-[20px] bg-navy min-[621px]:min-h-105"
                >
                  <Image
                    src={featured.coverImage}
                    alt={featured.title}
                    fill
                    priority
                    sizes="(max-width: 900px) 100vw, 67vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                  />
                  <div className="absolute inset-0 bg-linear-to-t from-navy/95 via-navy/35 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-5 text-white min-[621px]:p-8">
                    <span className="inline-flex rounded-full bg-white/95 px-3 py-1.5 text-[9px] font-semibold text-navy">
                      {featured.category}
                    </span>
                    <h2 className="mt-4 max-w-155 text-[28px] font-bold leading-[1.12] tracking-[-.04em] min-[621px]:text-[38px]">
                      {featured.title}
                    </h2>
                    <p className="mt-3 max-w-140 line-clamp-2 text-[12px] leading-[1.7] text-[#dde3ef]">
                      {featured.excerpt}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-3 text-[9px] text-[#cbd3e2]">
                      <span className="flex items-center gap-1.5">
                        <Clock3 size={12} aria-hidden="true" />
                        {featured.readingTime} membaca
                      </span>
                      <span className="flex items-center gap-1.5">
                        <CalendarDays size={12} aria-hidden="true" />
                        {featured.publishedAt}
                      </span>
                    </div>
                  </div>
                </Link>

                <aside className="rounded-[20px] border border-line bg-white p-5">
                  <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[.12em] text-navy">
                    <TrendingUp size={16} className="text-electric" aria-hidden="true" />
                    Sedang Tren
                  </div>
                  <div className="mt-5 divide-y divide-line">
                    {trending.slice(0, 3).map((article) => (
                      <Link
                        href={`/inspirasi/${article.slug}`}
                        key={article.id}
                        className="block py-4 first:pt-0 last:pb-0"
                      >
                        <p className="text-[9px] font-semibold text-electric">
                          {article.category}
                        </p>
                        <h3 className="mt-1.5 text-[12px] font-semibold leading-[1.45] text-navy hover:text-electric">
                          {article.title}
                        </h3>
                      </Link>
                    ))}
                  </div>
                </aside>
              </div>
            )}
          </Container>
        </section>

        <section className="bg-canvas pb-14 pt-6">
          <Container>
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-[22px] font-bold tracking-[-.03em] text-navy">
                Artikel Terbaru
              </h2>
              <span className="text-[10px] text-muted" aria-live="polite">
                {filtered.length
                  ? `Menampilkan ${firstVisibleArticle}–${lastVisibleArticle} dari ${filtered.length} artikel`
                  : "0 artikel"}
              </span>
            </div>

            {filtered.length ? (
              <div className="grid gap-4 min-[621px]:grid-cols-2 min-[901px]:grid-cols-3">
                {visibleArticles.map((article) => (
                  <article
                    key={article.id}
                    className="overflow-hidden rounded-[6px] border border-[#d4dbe5] bg-white transition-colors hover:border-[#9daabd]"
                  >
                    <Link
                      href={`/inspirasi/${article.slug}`}
                      className="relative block h-[200px] bg-[#e6e9ee]"
                    >
                      <Image
                        src={article.coverImage}
                        alt={article.title}
                        fill
                        sizes="(max-width: 620px) 100vw, (max-width: 900px) 50vw, 33vw"
                        className="object-cover"
                      />
                    </Link>
                    <div className="p-4">
                      <p className="text-[9px] font-semibold text-electric">
                        {article.category}
                      </p>
                      <Link href={`/inspirasi/${article.slug}`}>
                        <h3 className="mt-2 text-[14px] font-semibold leading-[1.45] text-navy hover:text-electric">
                          {article.title}
                        </h3>
                      </Link>
                      <p className="mt-2 min-h-[37px] line-clamp-2 text-[11px] leading-[1.65] text-muted">
                        {article.excerpt}
                      </p>
                      <div className="mt-4 flex items-center justify-between gap-3 border-t border-line pt-3 text-[9px] text-muted">
                        <span className="flex items-center gap-1.5">
                          <UserRound size={12} aria-hidden="true" />
                          {article.author}
                        </span>
                        <span>{article.readingTime}</span>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="rounded-[14px] border border-dashed border-[#ccd3dc] bg-white py-12 text-center">
                <h3 className="text-[15px] font-semibold text-navy">
                  Artikel tidak ditemukan
                </h3>
                <p className="mt-2 text-[11px] text-muted">
                  Coba kata pencarian atau kategori lain.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setCategory("Semua");
                  }}
                  className="mt-5 h-10 rounded-[9px] bg-navy px-4 text-[10px] font-semibold text-white"
                >
                  Reset pencarian
                </button>
              </div>
            )}

            {totalPages > 1 && (
              <nav
                aria-label="Navigasi halaman inspirasi"
                className="mt-8 flex justify-center"
              >
                <div className="inline-flex items-center">
                  <button
                    type="button"
                    onClick={() =>
                      setCurrentPage((page) => Math.max(1, page - 1))
                    }
                    disabled={currentPage === 1}
                    aria-label="Halaman sebelumnya"
                    className="inline-flex size-10 items-center justify-center rounded-l-[6px] border border-[#d1d5db] bg-white text-navy transition-colors hover:bg-[#f5f6f8] disabled:cursor-not-allowed disabled:text-[#aeb4bd]"
                  >
                    <ChevronLeft size={17} aria-hidden="true" />
                  </button>
                  {Array.from({ length: totalPages }, (_, index) => {
                    const page = index + 1;
                    return (
                      <button
                        key={page}
                        type="button"
                        onClick={() => setCurrentPage(page)}
                        aria-label={`Halaman ${page}`}
                        aria-current={
                          currentPage === page ? "page" : undefined
                        }
                        className={`${page > 1 ? "-ml-px" : ""} inline-flex size-10 items-center justify-center border border-[#d1d5db] text-[13px] transition-colors ${
                          currentPage === page
                            ? "z-[1] border-[#9ca3af] bg-[#f3f4f6] font-semibold text-navy"
                            : "bg-white text-[#4b5563] hover:bg-[#f5f6f8]"
                        }`}
                      >
                        {page}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() =>
                      setCurrentPage((page) => Math.min(totalPages, page + 1))
                    }
                    disabled={currentPage === totalPages}
                    aria-label="Halaman berikutnya"
                    className="-ml-px inline-flex size-10 items-center justify-center rounded-r-[6px] border border-[#d1d5db] bg-white text-navy transition-colors hover:bg-[#f5f6f8] disabled:cursor-not-allowed disabled:text-[#aeb4bd]"
                  >
                    <ChevronRight size={17} aria-hidden="true" />
                  </button>
                </div>
              </nav>
            )}
          </Container>
        </section>

        <section className="bg-canvas pb-12">
          <Container>
            <div className="flex flex-col gap-4 rounded-[8px] border border-[#d4dbe5] bg-white p-5 min-[621px]:flex-row min-[621px]:items-center min-[621px]:justify-between min-[621px]:p-6">
              <div>
                <h2 className="text-[17px] font-semibold tracking-[-.02em] text-navy">
                  Siap merencanakan acara?
                </h2>
                <p className="mt-1.5 max-w-[560px] text-[11px] leading-[1.7] text-muted">
                  Lanjutkan dari inspirasi ke pilihan paket dan layanan yang
                  sesuai.
                </p>
              </div>
              <Link
                href="/packages"
                className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-[6px] bg-navy px-4 text-[10px] font-semibold text-white transition-colors hover:bg-electric"
              >
                Jelajahi paket
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </div>
          </Container>
        </section>
      </main>
    </SiteLayout>
  );
}
