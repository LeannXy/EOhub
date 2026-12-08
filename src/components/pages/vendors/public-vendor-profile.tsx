import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, MapPin, Package, ShieldCheck } from "lucide-react";
import { Container } from "@/components/site/ui";
import type { PublicVendorProfile } from "@/types/vendor-package";

const FALLBACK_IMAGE = "/images/packages/package-recommended.jpg";

function formatPrice(price: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(price);
}

function getWebsiteHref(website: string | null) {
  if (!website) return null;

  try {
    const url = new URL(website.startsWith("http") ? website : `https://${website}`);
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : null;
  } catch {
    return null;
  }
}

export default function PublicVendorProfilePage({
  profile,
}: {
  profile: PublicVendorProfile;
}) {
  const portfolio = Array.from(
    new Set(
      profile.packages.flatMap((item) => [
        ...(item.thumbnailUrl ? [item.thumbnailUrl] : []),
        ...item.supportingImageUrls,
      ]),
    ),
  ).slice(0, 12);
  const websiteHref = getWebsiteHref(profile.website);
  const category = profile.customCategory || profile.businessCategory;
  const location = [profile.city, profile.country].filter(Boolean).join(", ");
  const initials = profile.businessName
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return (
    <main className="min-h-[65vh] bg-canvas">
      <div className="border-b border-line bg-white">
        <Container className="py-5 min-[621px]:py-7">
          <nav aria-label="Breadcrumb" className="mb-5 text-[10px] text-muted">
            <Link href="/" className="hover:text-electric">Beranda</Link>
            <span className="mx-2">/</span>
            <Link href="/vendors" className="hover:text-electric">Vendor</Link>
            <span className="mx-2">/</span>
            <span className="font-medium text-navy">{profile.businessName}</span>
          </nav>

          <section className="flex flex-col gap-5 min-[621px]:flex-row min-[621px]:items-center min-[621px]:justify-between">
            <div className="flex min-w-0 items-center gap-4">
              <span className="grid size-[68px] shrink-0 place-items-center rounded-xl bg-navy text-xl font-semibold text-white">
                {initials || "EO"}
              </span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-[22px] font-semibold tracking-[-.03em] text-navy min-[621px]:text-[28px]">
                    {profile.businessName}
                  </h1>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#edf7ef] px-2.5 py-1 text-[9px] font-semibold text-[#397247]">
                    <ShieldCheck size={12} aria-hidden="true" />
                    {profile.accountType === "PARTNER" ? "Partner terverifikasi" : "Vendor terverifikasi"}
                  </span>
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] text-muted">
                  <span>{category}</span>
                  {location && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin size={13} aria-hidden="true" />
                      {location}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1">
                    <Package size={13} aria-hidden="true" />
                    {profile.packages.length} paket aktif
                  </span>
                </div>
              </div>
            </div>

            {websiteHref && (
              <a
                href={websiteHref}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-10 w-fit shrink-0 items-center gap-2 rounded-md border border-line px-3.5 text-[11px] font-medium text-navy transition-colors hover:border-navy"
              >
                Kunjungi situs
                <ArrowUpRight size={14} aria-hidden="true" />
              </a>
            )}
          </section>

          <nav aria-label="Navigasi profil" className="mt-6 flex gap-6 border-t border-line pt-4 text-[11px] font-medium text-muted">
            <a href="#paket" className="transition-colors hover:text-electric">Paket</a>
            {portfolio.length > 0 && (
              <a href="#portofolio" className="transition-colors hover:text-electric">Portofolio</a>
            )}
            {profile.description && (
              <a href="#tentang" className="transition-colors hover:text-electric">Tentang</a>
            )}
          </nav>
        </Container>
      </div>

      <Container className="py-7 min-[621px]:py-9">
        {profile.description && (
          <section id="tentang" className="mb-8 max-w-3xl scroll-mt-24">
            <h2 className="text-[15px] font-semibold text-navy">Tentang {profile.businessName}</h2>
            <p className="mt-2 whitespace-pre-line text-[12px] leading-7 text-muted">
              {profile.description}
            </p>
          </section>
        )}

        {portfolio.length > 0 && (
          <section id="portofolio" className="mb-9 scroll-mt-24">
            <div className="mb-4 flex items-end justify-between gap-4">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[.12em] text-electric">Pilihan karya</p>
                <h2 className="mt-1 text-[18px] font-semibold tracking-[-.02em] text-navy">Portofolio</h2>
              </div>
              <span className="text-[10px] text-muted">{portfolio.length} foto</span>
            </div>
            <div className="grid grid-cols-2 gap-3 min-[621px]:grid-cols-3 min-[901px]:grid-cols-4">
              {portfolio.map((image, index) => (
                <div key={image} className="relative aspect-[4/3] overflow-hidden rounded-md bg-[#e6e9ee]">
                  <Image
                    src={image}
                    alt={`${profile.businessName} - portofolio ${index + 1}`}
                    fill
                    sizes="(max-width: 620px) 50vw, (max-width: 900px) 33vw, 25vw"
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
          </section>
        )}

        <section id="paket" className="scroll-mt-24">
          <div className="mb-4 flex items-end justify-between gap-4">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[.12em] text-electric">Layanan tersedia</p>
              <h2 className="mt-1 text-[18px] font-semibold tracking-[-.02em] text-navy">
                Paket dari {profile.businessName}
              </h2>
            </div>
            <span className="text-[10px] text-muted">{profile.packages.length} paket</span>
          </div>
          <div className="grid gap-4 min-[621px]:grid-cols-2 min-[901px]:grid-cols-3">
            {profile.packages.map((item) => (
              <article key={item.id} className="overflow-hidden rounded-md border border-line bg-white transition-colors hover:border-[#9daabd]">
                <Link
                  href={`/packages/${encodeURIComponent(item.id)}`}
                  className="group block"
                  aria-label={`Lihat paket ${item.name}`}
                >
                  <div className="relative aspect-[16/10] bg-[#e6e9ee]">
                    <Image
                      src={item.thumbnailUrl || item.supportingImageUrls[0] || FALLBACK_IMAGE}
                      alt={item.name}
                      fill
                      sizes="(max-width: 620px) 100vw, (max-width: 900px) 50vw, 33vw"
                      className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                    <span className="absolute left-3 top-3 bg-white px-2.5 py-1 text-[9px] font-medium text-navy">
                      {item.category}
                    </span>
                  </div>
                  <div className="p-4">
                    <h3 className="line-clamp-1 text-[13px] font-semibold text-navy">{item.name}</h3>
                    <p className="mt-1 line-clamp-2 min-h-9 text-[10px] leading-5 text-muted">
                      {item.description || "Lihat detail layanan dan isi paket."}
                    </p>
                    <div className="mt-3 flex items-end justify-between gap-3 border-t border-line pt-3">
                      <div>
                        <p className="text-[9px] text-muted">Mulai dari</p>
                        <p className="mt-0.5 text-[13px] font-semibold text-navy">{formatPrice(item.price)}</p>
                      </div>
                      <span className="text-[9px] text-muted">Hingga {item.capacity.toLocaleString("id-ID")} tamu</span>
                    </div>
                  </div>
                </Link>
              </article>
            ))}
          </div>
        </section>
      </Container>
    </main>
  );
}
