"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  Clock3,
  Mail,
  Search,
  TrendingUp,
  UserRound,
} from "lucide-react";
import { FormEvent, useMemo, useState } from "react";
import { Container } from "../../site/ui";
import SiteLayout from "../../site/site-layout";
import { articles, articleCategories } from "./data";

export default function ContentHub() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<(typeof articleCategories)[number]>(
    "Semua",
  );
  const [visibleCount, setVisibleCount] = useState(3);
  const [email, setEmail] = useState("");
  const [newsletterMessage, setNewsletterMessage] = useState("");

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

  function subscribe(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setNewsletterMessage("Masukkan alamat email yang valid.");
      return;
    }
    setNewsletterMessage(
      "Berhasil divalidasi secara lokal. Belum ada email yang dikirim.",
    );
  }

  return (
    <SiteLayout activeHref="/inspirasi">
      <main>
        <section className="bg-canvas py-9 min-[621px]:py-12">
          <Container>
            <div className="flex flex-col gap-5 min-[901px]:flex-row min-[901px]:items-end min-[901px]:justify-between">
              <div>
                <nav className="mb-4 text-[10px] text-muted" aria-label="Breadcrumb">
                  <Link href="/" className="hover:text-electric">
                    Beranda
                  </Link>{" "}
                  / <span className="font-semibold text-navy">Inspirasi</span>
                </nav>
                <h1 className="text-[clamp(32px,5vw,46px)] font-bold leading-[1.12] tracking-[-.05em] text-navy">
                  Event Guide &amp; Inspirasi
                </h1>
                <p className="mt-3 max-w-[620px] text-[13px] leading-[1.75] text-muted">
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
                  onChange={(event) => setSearch(event.target.value)}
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
                  onClick={() => setCategory(item)}
                  className={`h-9 shrink-0 rounded-full border px-4 text-[10px] font-semibold transition ${
                    category === item
                      ? "border-navy bg-navy text-white"
                      : "border-line bg-white text-navy hover:border-navy"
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
                  className="group relative min-h-[360px] overflow-hidden rounded-[20px] bg-navy min-[621px]:min-h-[420px]"
                >
                  <Image
                    src={featured.coverImage}
                    alt={featured.title}
                    fill
                    priority
                    sizes="(max-width: 900px) 100vw, 67vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-navy/95 via-navy/35 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-5 text-white min-[621px]:p-8">
                    <span className="inline-flex rounded-full bg-white/95 px-3 py-1.5 text-[9px] font-semibold text-navy">
                      {featured.category}
                    </span>
                    <h2 className="mt-4 max-w-[620px] text-[28px] font-bold leading-[1.12] tracking-[-.04em] min-[621px]:text-[38px]">
                      {featured.title}
                    </h2>
                    <p className="mt-3 max-w-[560px] line-clamp-2 text-[12px] leading-[1.7] text-[#dde3ef]">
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
              <span className="text-[10px] text-muted">
                {filtered.length} artikel
              </span>
            </div>

            {filtered.length ? (
              <div className="grid gap-4 min-[621px]:grid-cols-2 min-[901px]:grid-cols-3">
                {filtered.slice(0, visibleCount).map((article) => (
                  <article
                    key={article.id}
                    className="overflow-hidden rounded-[14px] border border-line bg-white"
                  >
                    <Link
                      href={`/inspirasi/${article.slug}`}
                      className="relative block h-[170px]"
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
                      <p className="mt-2 line-clamp-2 text-[11px] leading-[1.65] text-muted">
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

            {visibleCount < filtered.length && (
              <div className="mt-7 text-center">
                <button
                  type="button"
                  onClick={() => setVisibleCount((count) => count + 3)}
                  className="h-10 rounded-[9px] border border-line bg-white px-5 text-[10px] font-semibold text-navy hover:border-navy"
                >
                  Muat lebih banyak
                </button>
              </div>
            )}
          </Container>
        </section>

        <section className="pb-12">
          <Container className="grid gap-5 min-[901px]:grid-cols-2">
            <div className="rounded-[18px] border border-navy bg-navy p-6 text-white">
              <h2 className="text-[20px] font-bold tracking-[-.03em]">
                Butuh Bantuan Merencanakan Acara?
              </h2>
              <p className="mt-2 max-w-[480px] text-[11px] leading-[1.7] text-[#cfd6e4]">
                Temukan layanan dan vendor yang sesuai dengan kebutuhan acara
                Anda.
              </p>
              <Link
                href="/packages"
                className="mt-5 inline-flex h-11 items-center gap-2 rounded-[9px] bg-electric px-4 text-[10px] font-semibold text-white"
              >
                Jelajahi Paket Acara
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </div>

            <div className="rounded-[18px] border border-line bg-white p-6">
              <h2 className="text-[17px] font-bold text-navy">
                Dapatkan panduan EOHub
              </h2>
              <p className="mt-2 text-[11px] leading-[1.7] text-muted">
                Masukkan email untuk pratinjau newsletter lokal. Tidak ada
                pengiriman data ke layanan email.
              </p>
              <form className="mt-5 flex gap-2" onSubmit={subscribe} noValidate>
                <label className="relative flex-1">
                  <span className="sr-only">Email newsletter</span>
                  <Mail
                    size={15}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"
                    aria-hidden="true"
                  />
                  <input
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="Alamat email"
                    className="h-11 w-full rounded-[9px] border border-line pl-9 pr-3 text-[11px] outline-none focus:border-electric"
                  />
                </label>
                <button
                  type="submit"
                  className="h-11 shrink-0 rounded-[9px] bg-gold px-4 text-[10px] font-semibold text-navy"
                >
                  Berlangganan
                </button>
              </form>
              {newsletterMessage && (
                <p
                  role="status"
                  className="mt-3 text-[10px] font-medium text-electric"
                >
                  {newsletterMessage}
                </p>
              )}
            </div>
          </Container>
        </section>
      </main>
    </SiteLayout>
  );
}
