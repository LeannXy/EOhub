"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  CalendarDays,
  ChevronDown,
  Clock3,
  Copy,
  Link2,
  MessageCircle,
  Share2,
  UserRound,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Container } from "../../site/ui";
import { articles, type Article } from "./data";

export default function ArticleDetail({ article }: { article: Article }) {
  const [progress, setProgress] = useState(0);
  const [tocOpen, setTocOpen] = useState(false);
  const [copyMessage, setCopyMessage] = useState("");

  const headings = useMemo(
    () =>
      article.content.filter(
        (block) => block.type === "heading",
      ) as Extract<(typeof article.content)[number], { type: "heading" }>[],
    [article],
  );

  const related = articles
    .filter(
      (item) =>
        item.slug !== article.slug &&
        (item.category === article.category ||
          item.tags.some((tag) => article.tags.includes(tag))),
    )
    .slice(0, 3);

  useEffect(() => {
    function updateProgress() {
      const root = document.documentElement;
      const max = root.scrollHeight - root.clientHeight;
      setProgress(max > 0 ? (root.scrollTop / max) * 100 : 0);
    }
    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    return () => window.removeEventListener("scroll", updateProgress);
  }, []);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopyMessage("Tautan berhasil disalin");
    } catch {
      setCopyMessage("Tautan siap disalin dari bilah alamat");
    }
  }

  function shareWhatsApp() {
    const url = encodeURIComponent(window.location.href);
    window.open(`https://wa.me/?text=${url}`, "_blank", "noopener,noreferrer");
  }

  function shareFacebook() {
    const url = encodeURIComponent(window.location.href);
    window.open(
      `https://www.facebook.com/sharer/sharer.php?u=${url}`,
      "_blank",
      "noopener,noreferrer",
    );
  }

  function shareX() {
    const url = encodeURIComponent(window.location.href);
    const text = encodeURIComponent(article.title);
    window.open(
      `https://twitter.com/intent/tweet?url=${url}&text=${text}`,
      "_blank",
      "noopener,noreferrer",
    );
  }

  return (
    <main className="bg-canvas">
      <div
        className="fixed left-0 top-0 z-50 h-0.5 bg-electric"
        style={{ width: `${Math.min(100, progress)}%` }}
        aria-hidden="true"
      />
      <Container className="py-5 min-[621px]:py-8">
        <nav
          aria-label="Breadcrumb"
          className="mb-6 flex flex-wrap items-center gap-2 text-[10px] text-muted min-[901px]:mb-8"
        >
          <Link href="/" className="hover:text-electric">
            Beranda
          </Link>
          <span>/</span>
          <Link href="/inspirasi" className="hover:text-electric">
            Inspirasi
          </Link>
          <span>/</span>
          <span className="max-w-[240px] truncate font-semibold text-navy">
            {article.title}
          </span>
        </nav>

        <header className="mx-auto max-w-[960px] text-center">
          <p className="inline-flex rounded-full bg-electric/10 px-3 py-1 text-[9px] font-bold uppercase tracking-[.14em] text-electric">
            {article.category}
          </p>
          <h1 className="mx-auto mt-4 max-w-[820px] text-[clamp(30px,5vw,46px)] font-bold leading-[1.14] tracking-[-.045em] text-navy">
            {article.title}
          </h1>
          <p className="mx-auto mt-4 max-w-[680px] text-[12px] leading-[1.8] text-muted min-[621px]:text-[13px]">
            {article.excerpt}
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-x-5 gap-y-2 text-[10px] text-muted">
            <span className="flex items-center gap-1.5">
              <UserRound size={13} aria-hidden="true" />
              {article.author}
            </span>
            <span className="flex items-center gap-1.5">
              <CalendarDays size={13} aria-hidden="true" />
              {article.publishedAt}
            </span>
            <span className="flex items-center gap-1.5">
              <Clock3 size={13} aria-hidden="true" />
              {article.readingTime} membaca
            </span>
          </div>
        </header>

        <div className="relative mt-7 h-[220px] overflow-hidden rounded-[14px] bg-[#e5e8ec] min-[621px]:h-[350px] min-[901px]:mt-9 min-[901px]:h-[420px] min-[901px]:rounded-[18px]">
          <Image
            src={article.coverImage}
            alt={article.title}
            fill
            priority
            sizes="(max-width: 900px) 100vw, 1280px"
            className="object-cover"
          />
        </div>

        {headings.length > 1 && (
          <div className="mx-auto mt-5 max-w-[1120px] min-[981px]:hidden">
            <button
              type="button"
              onClick={() => setTocOpen((open) => !open)}
              className="flex h-11 w-full items-center justify-between rounded-[10px] border border-line bg-white px-4 text-[11px] font-semibold text-navy"
              aria-expanded={tocOpen}
            >
              Daftar isi
              <ChevronDown
                size={16}
                className={`transition-transform ${tocOpen ? "rotate-180" : ""}`}
                aria-hidden="true"
              />
            </button>
            {tocOpen && (
              <nav className="mt-2 rounded-[10px] border border-line bg-white p-3">
                {headings.map((heading) => (
                  <a
                    key={heading.id}
                    href={`#${heading.id}`}
                    onClick={() => setTocOpen(false)}
                    className="block py-2 text-[11px] text-muted hover:text-electric"
                  >
                    {heading.text}
                  </a>
                ))}
              </nav>
            )}
          </div>
        )}

        <div className="mx-auto mt-7 grid w-full min-w-0 max-w-[1120px] items-start gap-8 min-[981px]:mt-10 min-[981px]:grid-cols-[minmax(0,1fr)_300px] min-[981px]:gap-12">
          <article
            className="w-full min-w-0 text-[13px] leading-[1.9] text-[#454b55] min-[621px]:text-[14px]"
          >
            {headings.length > 1 && (
              <nav
                aria-label="Daftar isi artikel"
                className="mb-8 hidden rounded-[14px] border border-line bg-white p-5 min-[981px]:block"
              >
                <p className="text-[9px] font-bold uppercase tracking-[.12em] text-muted">
                  Dalam artikel ini
                </p>
                <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
                  {headings.map((heading) => (
                    <a
                      key={heading.id}
                      href={`#${heading.id}`}
                      className="text-[10px] font-medium text-navy hover:text-electric"
                    >
                      {heading.text}
                    </a>
                  ))}
                </div>
              </nav>
            )}

            {article.content.map((block, index) => {
              if (block.type === "paragraph") {
                return (
                  <p className="mb-5" key={index}>
                    {block.text}
                  </p>
                );
              }
              if (block.type === "heading") {
                const Tag = block.level === 2 ? "h2" : "h3";
                return (
                  <Tag
                    id={block.id}
                    key={block.id}
                    className={`scroll-mt-24 font-bold tracking-[-.03em] text-navy ${
                      block.level === 2
                        ? "mb-4 mt-9 text-[22px] min-[621px]:text-[25px]"
                        : "mb-3 mt-7 text-[17px] min-[621px]:text-[19px]"
                    }`}
                  >
                    {block.text}
                  </Tag>
                );
              }
              if (block.type === "list") {
                const Tag = block.ordered ? "ol" : "ul";
                return (
                  <Tag
                    className={`mb-5 grid gap-2 pl-5 ${
                      block.ordered ? "list-decimal" : "list-disc"
                    }`}
                    key={index}
                  >
                    {block.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </Tag>
                );
              }
              if (block.type === "blockquote") {
                return (
                  <blockquote
                    className="my-7 border-l-2 border-gold bg-[#fffaf0] px-5 py-4 text-[12px] italic leading-[1.8] text-navy"
                    key={index}
                  >
                    {block.text}
                  </blockquote>
                );
              }
              if (block.type === "callout") {
                return (
                  <aside
                    className="my-8 rounded-[14px] border border-line bg-white p-5 text-center min-[621px]:p-7"
                    key={index}
                  >
                    <h2 className="text-[18px] font-bold text-navy">
                      {block.title}
                    </h2>
                    <p className="mx-auto mt-2 max-w-[520px] text-[12px] leading-[1.7] text-muted">
                      {block.text}
                    </p>
                    <Link
                      href="/packages"
                      className="mt-4 inline-flex h-10 items-center gap-2 rounded-[9px] bg-electric px-4 text-[10px] font-semibold text-white"
                    >
                      Jelajahi Paket Acara
                    </Link>
                  </aside>
                );
              }
              return (
                <div className="my-6 w-full max-w-full overflow-x-auto" key={index}>
                  <table className="w-full min-w-[520px] border-collapse text-left text-[11px]">
                    <thead className="bg-navy text-white">
                      <tr>
                        {block.headers.map((header) => (
                          <th className="px-3 py-3" key={header}>
                            {header}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {block.rows.map((row) => (
                        <tr
                          className="border-b border-line bg-white"
                          key={row.join("-")}
                        >
                          {row.map((cell) => (
                            <td className="px-3 py-3" key={cell}>
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              );
            })}

            <div className="mt-9 border-t border-line pt-5">
              <p className="mb-3 text-[9px] font-bold uppercase tracking-[.12em] text-muted">
                Bagikan artikel
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={copyLink}
                  className="inline-flex h-9 items-center gap-2 rounded-full border border-line bg-white px-3 text-[10px] font-semibold text-navy"
                >
                  <Copy size={14} aria-hidden="true" />
                  Salin tautan
                </button>
                <button
                  type="button"
                  onClick={shareWhatsApp}
                  className="grid size-9 place-items-center rounded-full border border-line bg-white text-navy"
                  aria-label="Bagikan ke WhatsApp"
                >
                  <MessageCircle size={15} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={shareFacebook}
                  className="grid size-9 place-items-center rounded-full border border-line bg-white text-navy"
                  aria-label="Bagikan ke Facebook"
                >
                  <Share2 size={15} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={shareX}
                  className="grid size-9 place-items-center rounded-full border border-line bg-white text-navy"
                  aria-label="Bagikan ke X"
                >
                  <X size={15} aria-hidden="true" />
                </button>
              </div>
              {copyMessage && (
                <p role="status" className="mt-2 text-[10px] text-electric">
                  {copyMessage}
                </p>
              )}
            </div>
          </article>

          <aside className="grid content-start gap-5" aria-label="Rekomendasi terkait">
            <section className="rounded-[14px] border border-line bg-white p-5 min-[621px]:p-6">
              <p className="text-[9px] font-bold uppercase tracking-[.12em] text-electric">
                Related Venues &amp; Vendors
              </p>
              <h2 className="mt-3 text-[17px] font-bold leading-[1.4] tracking-[-.02em] text-navy">
                Mulai rencanakan acara Anda
              </h2>
              <p className="mt-2 text-[11px] leading-[1.7] text-muted">
                Temukan pilihan paket acara yang sesuai dengan kebutuhan dan
                anggaran Anda.
              </p>
              <Link
                href="/packages"
                className="mt-4 inline-flex h-10 w-full items-center justify-center gap-2 rounded-[9px] bg-electric px-4 text-[10px] font-semibold text-white transition hover:bg-electric/90"
              >
                Jelajahi paket acara
                <Link2 size={13} aria-hidden="true" />
              </Link>
            </section>

            {related.length > 0 && (
              <section className="rounded-[14px] border border-line bg-white p-5 min-[621px]:p-6">
                <h2 className="text-[12px] font-bold text-navy">
                  Artikel Terkait
                </h2>
                <div className="mt-4 grid gap-4">
                  {related.map((item) => (
                    <Link
                      href={`/inspirasi/${item.slug}`}
                      key={item.slug}
                      className="group flex min-w-0 items-start gap-3"
                    >
                      <div className="relative h-[64px] w-[76px] shrink-0 overflow-hidden rounded-[8px] bg-canvas">
                        <Image
                          src={item.coverImage}
                          alt=""
                          fill
                          sizes="76px"
                          className="object-cover transition duration-300 group-hover:scale-105"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[8px] font-semibold uppercase tracking-[.08em] text-electric">
                          {item.category}
                        </p>
                        <h3 className="mt-1 line-clamp-2 text-[10px] font-semibold leading-[1.5] text-navy group-hover:text-electric">
                          {item.title}
                        </h3>
                        <p className="mt-1 text-[8px] text-muted">
                          {item.readingTime} membaca
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
                <Link
                  href="/inspirasi"
                  className="mt-5 inline-flex items-center gap-2 border-t border-line pt-4 text-[10px] font-semibold text-navy hover:text-electric"
                >
                  Lihat semua artikel
                  <ArrowLeft size={13} className="rotate-180" aria-hidden="true" />
                </Link>
              </section>
            )}
          </aside>
        </div>

        <Link
          href="/inspirasi"
          className="mx-auto mt-8 inline-flex h-10 max-w-[1120px] items-center gap-2 border-t border-line pt-4 text-[10px] font-semibold text-navy hover:text-electric min-[981px]:flex"
        >
          <ArrowLeft size={14} aria-hidden="true" />
          Kembali ke daftar artikel
        </Link>
      </Container>
    </main>
  );
}
