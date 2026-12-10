import Link from "next/link";
import {
  ArrowUpRight,
  Building2,
  Globe2,
  MapPin,
  Package,
  Phone,
  ShieldCheck,
  Star,
} from "lucide-react";
import { Container } from "@/components/site/ui";
import type { PublicVendorProfile } from "@/types/vendor-package";
import VendorProfileCatalogTabs from "./vendor-profile-catalog-tabs";
import PartnershipProfileAction from "./partnership-profile-action";

function getSocialHref(value: string | null, hosts: readonly string[]) {
  if (!value) return null;

  try {
    const url = new URL(value);
    const allowedHost = hosts.some(
      (host) => url.hostname === host || url.hostname.endsWith(`.${host}`),
    );
    return (url.protocol === "https:" || url.protocol === "http:") &&
      allowedHost &&
      !url.username &&
      !url.password
      ? url.toString()
      : null;
  } catch {
    return null;
  }
}

function getWebsiteHref(value: string | null) {
  if (!value) return null;

  try {
    const url = new URL(value);
    return (url.protocol === "https:" || url.protocol === "http:") &&
      !url.username &&
      !url.password
      ? url.toString()
      : null;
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
  const socialLinks = [
    { label: "Instagram", href: getSocialHref(profile.instagramUrl, ["instagram.com"]) },
    { label: "Facebook", href: getSocialHref(profile.facebookUrl, ["facebook.com", "fb.com"]) },
    { label: "TikTok", href: getSocialHref(profile.tiktokUrl, ["tiktok.com"]) },
    { label: "YouTube", href: getSocialHref(profile.youtubeUrl, ["youtube.com", "youtu.be"]) },
  ].filter((social): social is { label: string; href: string } => social.href !== null);
  const category = profile.customCategory || profile.businessCategory;
  const location = [profile.city, profile.country].filter(Boolean).join(", ");
  const businessLocation = profile.businessAddress
    ? [
        profile.businessAddress,
        profile.city,
        profile.postalCode,
        profile.country,
      ]
        .filter(Boolean)
        .join(", ")
    : null;
  const websiteHref = getWebsiteHref(profile.website);
  const phoneHref = profile.businessPhone
    ? `tel:${profile.businessPhone.replace(/[^\d+]/g, "")}`
    : null;
  const joinedYear = new Date(profile.joinedAt).getFullYear();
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
            <Link href="/vendors" className="hover:text-electric">Vendor &amp; Partner</Link>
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
                    {profile.activePackageCount} paket aktif
                  </span>
                </div>
              </div>
            </div>

            {socialLinks.length > 0 && (
              <nav aria-label="Media sosial usaha" className="flex flex-wrap gap-2">
                {socialLinks.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Kunjungi ${social.label} ${profile.businessName}`}
                    className="inline-flex h-9 items-center gap-1.5 rounded-md border border-line bg-white px-3 text-[10px] font-medium text-navy transition-colors hover:border-navy"
                  >
                    {social.label}
                    <ArrowUpRight size={12} aria-hidden="true" />
                  </a>
                ))}
              </nav>
            )}
          </section>

          <PartnershipProfileAction profile={profile} />

        </Container>
      </div>

      <Container className="py-7 min-[621px]:py-9">
        <section
          aria-label="Aktivitas usaha di EOHub"
          className="mb-7 grid grid-cols-2 gap-y-4 border-b border-line pb-5 min-[901px]:grid-cols-4 min-[901px]:divide-x min-[901px]:divide-line"
        >
          <div className="px-3 first:pl-0">
            <p className="text-[17px] font-semibold tracking-[-.02em] text-navy">
              {joinedYear}
            </p>
            <p className="mt-1 text-[9px] text-muted">Bergabung di EOHub</p>
          </div>
          <div className="px-3">
            <p className="text-[17px] font-semibold tracking-[-.02em] text-navy">
              {profile.activePackageCount}
            </p>
            <p className="mt-1 text-[9px] text-muted">Paket aktif</p>
          </div>
          <div className="px-3">
            <p className="text-[17px] font-semibold tracking-[-.02em] text-navy">
              {profile.acceptedOrderCount}
            </p>
            <p
              className="mt-1 text-[9px] text-muted"
              title="Jumlah pesanan yang diterima vendor; bukan jumlah transaksi selesai."
            >
              Pesanan diterima
            </p>
          </div>
          <div className="px-3">
            <p className="flex items-center gap-1 text-[14px] font-semibold tracking-[-.02em] text-navy">
              <Star size={14} className="shrink-0 text-[#f0b429]" aria-hidden="true" />
              {profile.averageRating === null
                ? "Belum ada"
                : profile.averageRating.toFixed(1)}
            </p>
            <p className="mt-1 text-[9px] text-muted">
              {profile.reviewCount > 0
                ? `Rata-rata dari ${profile.reviewCount} ulasan`
                : "Belum ada ulasan"}
            </p>
          </div>
        </section>

        {(phoneHref || websiteHref || businessLocation) && (
          <section
            aria-labelledby="vendor-contact-heading"
            className="mb-8 rounded-[12px] border border-line bg-white p-5"
          >
            <h2
              id="vendor-contact-heading"
              className="text-[14px] font-semibold text-navy"
            >
              Informasi vendor
            </h2>
            <div className="mt-4 flex flex-wrap gap-x-6 gap-y-3 text-[11px]">
              {phoneHref && (
                <a
                  href={phoneHref}
                  className="inline-flex items-center gap-2 text-muted transition-colors hover:text-electric"
                >
                  <Phone size={14} className="text-electric" aria-hidden="true" />
                  {profile.businessPhone}
                </a>
              )}
              {businessLocation && (
                <span className="inline-flex items-start gap-2 text-muted">
                  <Building2 size={14} className="mt-0.5 shrink-0 text-electric" aria-hidden="true" />
                  {businessLocation}
                </span>
              )}
              {websiteHref && (
                <a
                  href={websiteHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-muted transition-colors hover:text-electric"
                >
                  <Globe2 size={14} className="text-electric" aria-hidden="true" />
                  Situs web
                  <ArrowUpRight size={12} aria-hidden="true" />
                </a>
              )}
            </div>
          </section>
        )}

        {profile.description && (
          <section className="mb-8 max-w-3xl">
            <h2 className="text-[15px] font-semibold text-navy">Tentang {profile.businessName}</h2>
            <p className="mt-2 whitespace-pre-line text-[12px] leading-7 text-muted">
              {profile.description}
            </p>
          </section>
        )}

        <VendorProfileCatalogTabs
          businessName={profile.businessName}
          packages={profile.packages}
          portfolio={portfolio}
        />
        {profile.reviews.length > 0 && (
          <section className="mt-10">
            <div className="mb-4">
              <p className="text-[10px] font-semibold uppercase tracking-[.12em] text-electric">
                Pengalaman client
              </p>
              <h2 className="mt-1 text-[18px] font-semibold tracking-[-.02em] text-navy">
                Ulasan untuk {profile.businessName}
              </h2>
            </div>
            <div className="grid gap-3 min-[901px]:grid-cols-2">
              {profile.reviews.map((review) => (
                <article
                  key={review.id}
                  className="rounded-[12px] border border-line bg-white p-4 min-[621px]:p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-semibold text-navy">
                        {review.customerName}
                      </p>
                      <p className="mt-1 text-[9px] text-muted">
                        {review.packageName} · {review.eventName}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-navy">
                      <Star
                        size={13}
                        fill="#f8bd45"
                        className="text-gold"
                        aria-hidden="true"
                      />
                      {review.rating.toFixed(1)}
                    </span>
                  </div>
                  <p className="mt-3 whitespace-pre-wrap text-[11px] leading-[1.7] text-muted">
                    {review.review}
                  </p>
                  {review.vendorReply && (
                    <div className="mt-3 rounded-[9px] bg-canvas px-3 py-2.5">
                      <p className="text-[9px] font-semibold text-navy">
                        Balasan vendor
                      </p>
                      <p className="mt-1 whitespace-pre-wrap text-[10px] leading-[1.65] text-muted">
                        {review.vendorReply}
                      </p>
                    </div>
                  )}
                  <p className="mt-3 text-[9px] text-muted">
                    {new Date(review.createdAt).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </p>
                </article>
              ))}
            </div>
          </section>
        )}
      </Container>
    </main>
  );
}
