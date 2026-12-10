import Image from "next/image";
import Link from "next/link";
import { Check, Sparkles } from "lucide-react";
import { benefits, categories, packages, steps } from "./data";
import {
  ActionLink,
  Container,
  SectionHeading,
  sectionSpacing,
} from "../site/ui";

export function CategoriesSection() {
  return (
    <section className={`${sectionSpacing} bg-[#f2f4f6]`} id="categories">
      <Container>
        <div className="mb-[34px] text-center min-[621px]:mb-[54px]">
          <SectionHeading
            centered
            title="Pilih Kategori Acara Anda"
            description="Kami menyediakan solusi perencanaan untuk berbagai kebutuhan acara Anda dengan standar kualitas tinggi."
          />
        </div>
        <div className="flex flex-wrap justify-center gap-3 min-[621px]:gap-[13px] min-[901px]:gap-[18px]">
          {categories.map(({ label, packageCategory, Icon }) => (
            <Link
              className="group flex basis-[calc((100%_-_0.75rem)/2)] flex-col items-center justify-center gap-[10px] rounded-[13px] border border-navy/5 bg-white px-3 py-[18px] text-center text-[10px] font-semibold text-navy shadow-[0_4px_14px_rgb(0_10_36_/_4%)] transition duration-200 hover:-translate-y-1 hover:shadow-[0_14px_28px_rgb(0_10_36_/_10%)] min-[621px]:min-h-[126px] min-[621px]:basis-[calc((100%_-_26px)/3)] min-[621px]:gap-[13px] min-[621px]:rounded-2xl min-[621px]:text-xs min-[901px]:basis-[calc((100%_-_72px)/5)]"
              href={
                packageCategory
                  ? `/packages?category=${encodeURIComponent(packageCategory)}`
                  : "/planner"
              }
              key={label}
            >
              <span className="grid size-[38px] place-items-center rounded-full bg-[#e9efff] text-electric transition-transform group-hover:scale-110 min-[621px]:size-11">
                <Icon size={20} strokeWidth={1.8} aria-hidden="true" />
              </span>
              <span>{label}</span>
            </Link>
          ))}
        </div>
      </Container>
    </section>
  );
}

export function HowItWorksSection() {
  return (
    <section className={`${sectionSpacing} bg-white`} id="how-it-works">
      <Container>
        <div className="mb-[52px] flex flex-col gap-[18px] min-[621px]:mb-[76px] min-[621px]:flex-row min-[621px]:items-end min-[621px]:justify-between min-[621px]:gap-8">
          <SectionHeading
            title="Cara Kerja EOHub"
            description="Hanya dalam 4 langkah mudah, rencana acara Anda siap dilaksanakan tanpa perlu menghubungi vendor satu per satu."
          />
          <span className="w-fit rounded-full bg-[#fff0cf] px-[13px] py-[9px] text-[10px] font-semibold text-[#79500a] min-[621px]:px-[17px] min-[621px]:py-[11px] min-[621px]:text-[11px]">
            Proses Cepat & Terintegrasi
          </span>
        </div>
        <ol className="grid grid-cols-1 gap-[38px] min-[621px]:grid-cols-2 min-[621px]:gap-x-[30px] min-[621px]:gap-y-12 min-[901px]:grid-cols-4 min-[901px]:gap-[30px]">
          {steps.map((step) => (
            <li
              className="relative border-t border-[#cfd4dc] pt-[22px] min-[621px]:pt-7"
              key={step.number}
            >
              <span
                className={`absolute left-0 top-[-17px] grid size-11 place-items-center rounded-[10px] text-[13px] font-bold text-white ${step.number === "04" ? "bg-electric" : "bg-navy"}`}
              >
                {step.number}
              </span>
              <h3 className="mb-[10px] mt-[15px] text-[15px] font-semibold text-navy min-[621px]:mt-[18px] min-[621px]:text-base">
                {step.title}
              </h3>
              <p className="m-0 text-xs leading-[1.75] text-muted">
                {step.description}
              </p>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}

export function BenefitsSection() {
  return (
    <section className={`${sectionSpacing} overflow-hidden bg-navy text-white`}>
      <Container>
        <div className="mb-[38px] text-center min-[621px]:mb-14">
          <SectionHeading centered title="Kenapa Memilih EOHub?" />
        </div>
        <div className="grid grid-cols-1 gap-[26px] min-[621px]:grid-cols-2 min-[621px]:gap-x-[26px] min-[621px]:gap-y-[34px] min-[901px]:grid-cols-3 min-[901px]:gap-x-9 min-[901px]:gap-y-10">
          {benefits.map(({ title, description, Icon }) => (
            <article className="flex items-start gap-[17px]" key={title}>
              <span className="grid size-[42px] shrink-0 place-items-center rounded-[11px] border border-white/10 bg-electric text-white">
                <Icon size={19} strokeWidth={1.8} aria-hidden="true" />
              </span>
              <div>
                <h3 className="mb-2 mt-0 text-sm font-semibold text-white">
                  {title}
                </h3>
                <p className="m-0 max-w-[360px] text-[11px] leading-[1.75] text-[#b7c0d0]">
                  {description}
                </p>
              </div>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}

export function PackagesSection() {
  return (
    <section className={`${sectionSpacing} bg-canvas`} id="packages">
      <Container>
        <div className="mb-8 flex flex-col gap-5 text-center min-[621px]:mb-12 min-[621px]:items-center">
          <SectionHeading
            centered
            title="Paket Populer"
            description="Pilih paket yang paling sesuai untuk kebutuhan acara Anda yang tak terlupakan."
          />
          <ActionLink
            href="/packages"
            variant="outline"
            className="mx-auto w-fit"
          >
            Lihat semua paket
          </ActionLink>
        </div>
        <div className="grid grid-cols-1 items-stretch gap-5 min-[621px]:grid-cols-3 min-[901px]:gap-7">
          {packages.map((eventPackage) => (
            <article
              className={`relative flex min-w-0 flex-col overflow-hidden rounded-[22px] border bg-white shadow-[0_10px_30px_rgb(0_10_36_/_7%)] transition-[border-color,box-shadow,transform] duration-300 hover:-translate-y-1 hover:border-[#9daabd] hover:shadow-[0_20px_44px_rgb(0_10_36_/_13%)] min-[901px]:rounded-[26px] ${eventPackage.featured ? "z-10 border-2 border-electric shadow-[0_18px_42px_rgb(0_81_213_/_16%)] min-[901px]:scale-[1.04] min-[901px]:shadow-[0_24px_54px_rgb(0_81_213_/_18%)]" : "border-[#d5dbe5]"}`}
              key={eventPackage.name}
            >
              {eventPackage.featured && (
                <div className="bg-electric px-3 py-2 text-center text-[9px] font-bold uppercase tracking-[.16em] text-white min-[621px]:text-[10px]">
                  Paling Populer
                </div>
              )}
              <div className="relative h-[205px] overflow-hidden bg-[#dfe3e9] min-[621px]:h-[180px] min-[901px]:h-[200px]">
                <Image
                  src={eventPackage.image}
                  alt={eventPackage.imageAlt}
                  fill
                  sizes="(max-width: 620px) 100vw, (max-width: 1040px) 33vw, 33vw"
                  className="object-cover"
                />
                {!eventPackage.featured && (
                  <span className="absolute left-4 top-4 rounded-full border border-white/80 bg-white/95 px-3 py-1.5 text-[9px] font-semibold uppercase tracking-wide text-navy">
                    {eventPackage.type}
                  </span>
                )}
              </div>
              <div className="flex flex-1 flex-col p-5 min-[901px]:p-7">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <h3 className="m-0 text-[16px] font-semibold text-navy min-[901px]:text-[18px]">
                  {eventPackage.name}
                  </h3>
                  {eventPackage.featured && (
                    <span className="shrink-0 rounded-full bg-[#fff4dd] px-2.5 py-1 text-[8px] font-bold uppercase tracking-wide text-[#895700]">
                      Rekomendasi
                    </span>
                  )}
                </div>
                <p className={`mb-5 mt-1 text-[23px] font-bold tracking-[-.035em] min-[901px]:text-[26px] ${eventPackage.featured ? "text-electric" : "text-navy"}`}>
                  {eventPackage.price}{" "}
                  <span className="text-[10px] font-medium tracking-normal text-muted min-[901px]:text-[11px]">
                    / mulai
                  </span>
                </p>
                <ul className="mb-6 mt-0 grid list-none gap-3 border-t border-[#e5e8ed] py-5 pl-0 text-[11px] leading-[1.65] text-[#505967] min-[901px]:gap-3.5 min-[901px]:text-[12px]">
                  {eventPackage.features.map((feature) => (
                    <li className="flex items-start gap-[9px]" key={feature}>
                      <Check
                        className="mt-px shrink-0 text-electric"
                        size={15}
                        strokeWidth={2.2}
                        aria-hidden="true"
                      />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
                <ActionLink
                  href="/packages"
                  variant={eventPackage.featured ? "blue" : "package"}
                  className={`mt-auto min-h-11 w-full ${eventPackage.featured ? "shadow-[0_10px_24px_rgb(0_81_213_/_22%)]" : ""}`}
                >
                  Pilih Paket
                </ActionLink>
              </div>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}

export function FinalCtaSection() {
  return (
    <section className="bg-canvas py-12 min-[621px]:py-[74px]" id="final-cta">
      <Container>
        <div className="relative overflow-hidden rounded-[25px] bg-navy px-5 py-[55px] text-center text-white min-[621px]:rounded-[34px] min-[621px]:px-8 min-[621px]:py-[76px]">
          <span
            className="pointer-events-none absolute left-[-60px] top-[-180px] size-[260px] rounded-full border border-white/[.07]"
            aria-hidden="true"
          />
          <span
            className="pointer-events-none absolute bottom-[-190px] right-[-100px] size-[340px] rounded-full border border-white/[.07]"
            aria-hidden="true"
          />
          <span className="relative mx-auto mb-[19px] grid size-[42px] place-items-center rounded-xl bg-white/[.08] text-gold">
            <Sparkles size={20} aria-hidden="true" />
          </span>
          <h2 className="relative mb-[14px] mt-0 text-[30px] font-bold leading-tight tracking-[-.04em] text-white min-[621px]:text-[clamp(30px,3.6vw,44px)]">
            Siap Membuat Acara Impian?
          </h2>
          <p className="relative mx-auto mb-7 mt-0 max-w-[540px] text-xs leading-[1.7] text-[#c2c9d6] min-[621px]:text-[13px]">
            Ribuan vendor siap membantu mewujudkan acara Anda. Mari mulai
            merencanakan sekarang juga.
          </p>
          <div className="relative flex flex-col items-center justify-center gap-3 min-[621px]:flex-row">
            <ActionLink
              href="/packages"
              variant="blue"
              className="w-full min-[621px]:w-auto min-[621px]:px-10"
            >
              Mulai Rencana Sekarang
            </ActionLink>
            <ActionLink
              href="/how-it-works"
              variant="glass"
              className="w-full min-[621px]:w-auto min-[621px]:px-10"
            >
              Pelajari Cara Kerja
            </ActionLink>
          </div>
        </div>
      </Container>
    </section>
  );
}
