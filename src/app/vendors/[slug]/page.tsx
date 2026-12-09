import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { MapPin, ShieldCheck, Star } from "lucide-react";
import {
  catalogPackages,
  getPublishedVerifiedReviews,
} from "@/components/pages/packages/catalog-data";
import PublicVendorProfilePage from "@/components/pages/vendors/public-vendor-profile";
import SiteLayout from "@/components/site/site-layout";
import { Container } from "@/components/site/ui";
import { getPublicVendorProfileByUsername } from "@/server/services/vendor-package.service";

export function generateStaticParams() {
  return catalogPackages.map((item) => ({ slug: item.slug }));
}

async function VendorRoute({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const item = catalogPackages.find((packageItem) => packageItem.slug === slug);
  if (!item) {
    const profile = await getPublicVendorProfileByUsername(slug);
    if (!profile) notFound();

    return (
      <SiteLayout activeHref="/vendors">
        <PublicVendorProfilePage profile={profile} />
      </SiteLayout>
    );
  }

  const publishedReviews = getPublishedVerifiedReviews(item);
  const averageRating =
    publishedReviews.length > 0
      ? publishedReviews.reduce((total, review) => total + review.rating, 0) /
        publishedReviews.length
      : 0;

  return (
    <SiteLayout activeHref="/vendors">
      <main className="bg-canvas">
        <Container className="py-6 min-[621px]:py-10">
          <nav className="mb-5 text-[10px] text-muted"><Link href="/vendors" className="hover:text-electric">Direktori Vendor &amp; Partner</Link><span> / </span><span className="font-semibold text-navy">{item.vendor}</span></nav>
          <div className="grid gap-6 min-[901px]:grid-cols-[1.45fr_.55fr]">
            <div>
              <div className="relative h-[300px] overflow-hidden rounded-[18px] min-[621px]:h-[440px]"><Image src={item.images[0]} alt={item.vendor} fill priority sizes="70vw" className="object-cover" /></div>
              <section className="mt-6 rounded-[16px] border border-line bg-white p-5 min-[621px]:p-7">
                <p className="text-[10px] font-bold uppercase tracking-[.12em] text-electric">{item.category}</p>
                <h1 className="mt-2 text-[28px] font-bold tracking-[-.04em] text-navy">{item.vendor}</h1>
                <div className="mt-3 flex flex-wrap gap-4 text-[11px] text-muted">
                  <span className="flex items-center gap-1">
                    <MapPin size={14} aria-hidden="true" />
                    {item.location}
                  </span>
                  {publishedReviews.length > 0 ? (
                    <span className="flex items-center gap-1">
                      <Star
                        size={14}
                        fill="#F8BD45"
                        className="text-gold"
                        aria-hidden="true"
                      />
                      {averageRating.toFixed(1)} · {publishedReviews.length} ulasan
                    </span>
                  ) : (
                    <span className="text-muted">Belum ada rating pembeli</span>
                  )}
                </div>
                <p className="mt-5 text-[12px] leading-[1.8] text-muted">{item.vendorDescription} {item.description}</p>
              </section>
              <section className="mt-5 rounded-[16px] border border-line bg-white p-5">
                <h2 className="text-[15px] font-semibold text-navy">Layanan tersedia</h2>
                <div className="mt-4 grid gap-2 min-[621px]:grid-cols-2">{item.services.map((service) => <span key={service} className="rounded-[9px] bg-canvas px-3 py-3 text-[11px] text-navy">{service}</span>)}</div>
              </section>
            </div>
            <aside className="h-fit rounded-[16px] border border-line bg-white p-5 min-[901px]:sticky min-[901px]:top-24">
              <div className="flex items-center gap-3"><span className="grid size-11 place-items-center rounded-[10px] bg-navy text-[12px] font-bold text-white">{item.vendorInitials}</span><div><p className="text-[13px] font-semibold text-navy">{item.vendor}</p><p className="mt-1 flex items-center gap-1 text-[9px] text-electric"><ShieldCheck size={12} />Profil terverifikasi pada demo</p></div></div>
              <p className="mt-5 text-[9px] text-muted">Paket mulai dari</p>
              <p className="mt-1 text-[20px] font-bold text-navy">Rp{item.price.toLocaleString("id-ID")}</p>
              <Link href="/planner" className="mt-5 inline-flex h-11 w-full items-center justify-center rounded-[9px] bg-navy text-[11px] font-semibold text-white">Pilih untuk perencanaan</Link>
              <Link href={`/packages/${item.slug}`} className="mt-3 inline-flex h-10 w-full items-center justify-center rounded-[9px] border border-line text-[11px] font-semibold text-navy">Lihat paket terkait</Link>
            </aside>
          </div>
        </Container>
      </main>
    </SiteLayout>
  );
}

export default function Page({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense
      fallback={
        <SiteLayout activeHref="/vendors">
          <main className="min-h-[65vh] bg-canvas" aria-busy="true">
            <Container className="py-6 min-[621px]:py-10">
              <div className="h-4 w-40 animate-pulse rounded bg-[#e6e9ee]" />
              <div className="mt-6 flex items-center gap-4">
                <div className="size-[68px] animate-pulse rounded-xl bg-[#e6e9ee]" />
                <div className="space-y-2">
                  <div className="h-6 w-56 animate-pulse rounded bg-[#e6e9ee]" />
                  <div className="h-4 w-40 animate-pulse rounded bg-[#e6e9ee]" />
                </div>
              </div>
              <div className="mt-9 grid gap-4 min-[621px]:grid-cols-2 min-[901px]:grid-cols-3">
                {Array.from({ length: 3 }, (_, index) => (
                  <div key={index} className="h-64 animate-pulse rounded-md border border-line bg-white" />
                ))}
              </div>
            </Container>
          </main>
        </SiteLayout>
      }
    >
      <VendorRoute params={params} />
    </Suspense>
  );
}
