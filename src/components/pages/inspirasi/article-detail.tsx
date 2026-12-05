"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUp,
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
      <Container className="py-6 min-[621px]:py-8">
        <nav
          aria-label="Breadcrumb"
          className="mb-6 flex flex-wrap items-center gap-2 text-[10px] text-muted"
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
          <p className="text-[10px] font-bold uppercase tracking-[.14em] text-electric">
            {article.category}
          </p>
          <h1 className="mx-auto mt-3 max-w-[820px] text-[clamp(32px,6vw,48px)] font-bold leading-[1.12] tracking-[-.05em] text-navy">
            {article.title}
          </h1>
          <p className="mx-auto mt-4 max-w-[680px] text-[13px] leading-[1.75] text-muted">
            {article.excerpt}
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-4 text-[10px] text-muted">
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

        <div className="relative mt-7 h-[260px] overflow-hidden rounded-[18px] bg-[#e5e8ec] min-[621px]:h-[430px]">
          <Image
            src={article.coverImage}
            alt={article.title}
            fill
            priority
            sizes="(max-width: 900px) 100vw, 960px"
            className="object-cover"
          />
        </div>

        {headings.length > 1 && (
          <div className="mx-auto mt-5 max-w-[960px] min-[901px]:hidden">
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

        <div className="mx-auto mt-7 grid w-full min-w-0 max-w-[960px] gap-8 min-[901px]:grid-cols-[180px_minmax(0,620px)_1fr]">
          {headings.length > 1 && (
            <aside className="hidden min-[901px]:block">
              <div className="sticky top-24 rounded-[12px] border border-line bg-white p-4">
                <p className="text-[9px] font-bold uppercase tracking-[.12em] text-navy">
                  Daftar isi
                </p>
                <nav className="mt-3 grid gap-1">
                  {headings.map((heading) => (
                    <a
                      key={heading.id}
                      href={`#${heading.id}`}
                      className="border-l border-line py-1.5 pl-3 text-[10px] leading-[1.5] text-muted hover:border-electric hover:text-electric"
                    >
                      {heading.text}
                    </a>
                  ))}
                </nav>
              </div>
            </aside>
          )}

          <article
            className={`w-full min-w-0 text-[13px] leading-[1.85] text-[#454b55] ${
              headings.length > 1 ? "" : "min-[901px]:col-start-2"
            }`}
          >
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
                        ? "mb-4 mt-8 text-[24px]"
                        : "mb-3 mt-6 text-[18px]"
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
                    className="my-6 border-l-2 border-gold bg-[#fffaf0] px-5 py-4 text-[12px] italic text-navy"
                    key={index}
                  >
                    {block.text}
                  </blockquote>
                );
              }
              if (block.type === "callout") {
                return (
                  <aside
                    className="my-7 rounded-[14px] border border-line bg-white p-5 text-center"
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

          <aside className="hidden min-[901px]:block" aria-label="Tautan pendukung">
            <div className="sticky top-24 rounded-[12px] border border-line bg-white p-4">
              <p className="text-[9px] font-bold uppercase tracking-[.12em] text-navy">
                Lanjutkan
              </p>
              <Link
                href="/packages"
                className="mt-3 flex items-center justify-between border-b border-line pb-3 text-[10px] font-semibold text-navy hover:text-electric"
              >
                Jelajahi paket
                <Link2 size={13} aria-hidden="true" />
              </Link>
              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                className="mt-3 flex items-center gap-2 text-[10px] font-semibold text-muted hover:text-electric"
              >
                <ArrowUp size={13} aria-hidden="true" />
                Kembali ke atas
              </button>
            </div>
          </aside>
        </div>

        {related.length > 0 && (
          <section className="mx-auto mt-10 max-w-[960px] border-t border-line pt-8">
            <h2 className="text-[22px] font-bold tracking-[-.03em] text-navy">
              Artikel terkait
            </h2>
            <div className="mt-5 grid gap-4 min-[621px]:grid-cols-3">
              {related.map((item) => (
                <Link
                  href={`/inspirasi/${item.slug}`}
                  key={item.slug}
                  className="overflow-hidden rounded-[14px] border border-line bg-white"
                >
                  <div className="relative h-[130px]">
                    <Image
                      src={item.coverImage}
                      alt={item.title}
                      fill
                      sizes="(max-width: 620px) 100vw, 320px"
                      className="object-cover"
                    />
                  </div>
                  <div className="p-4">
                    <p className="text-[9px] font-semibold text-electric">
                      {item.category}
                    </p>
                    <h3 className="mt-2 text-[12px] font-semibold leading-[1.45] text-navy">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-[9px] text-muted">
                      {item.readingTime} membaca
                    </p>
                  </div>
                </Link>
              ))}
            </div>
            <Link
              href="/inspirasi"
              className="mt-6 inline-flex h-10 items-center gap-2 rounded-[9px] border border-line bg-white px-4 text-[10px] font-semibold text-navy"
            >
              <ArrowLeft size={14} aria-hidden="true" />
              Kembali ke daftar artikel
            </Link>
          </section>
        )}
      </Container>
    </main>
  );
}
