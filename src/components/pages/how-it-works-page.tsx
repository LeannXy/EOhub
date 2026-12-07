import Image from "next/image";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  LayoutDashboard,
  Rocket,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  UsersRound,
} from "lucide-react";
import SiteLayout from "../site/site-layout";
import { ActionLink, Container, SectionHeading } from "../site/ui";

const steps = [
  {
    title: "Isi Kebutuhan Acara",
    description:
      "Gunakan Event Planner untuk menyampaikan tipe acara, lokasi, anggaran, dan konsep pilihan Anda.",
    Icon: SlidersHorizontal,
  },
  {
    title: "Rekomendasi Cerdas",
    description:
      "Sistem menganalisis ribuan vendor untuk memberikan tiga opsi paket terbaik yang paling sesuai.",
    Icon: Sparkles,
  },
  {
    title: "Kustomisasi Ahli",
    description:
      "Sesuaikan paket dan verifikasi setiap detail bersama tim Event Planner profesional kami.",
    Icon: SlidersHorizontal,
  },
  {
    title: "Pantau Progres",
    description:
      "Amankan tanggal dan pantau setiap tahap persiapan melalui dashboard Anda.",
    Icon: LayoutDashboard,
  },
];

const comparisons = [
  {
    title: "Cara Tradisional",
    Icon: CheckCircle2,
    tone: "text-[#d94c4c]",
    items: [
      "Telepon puluhan vendor secara manual satu per satu.",
      "Biaya tidak transparan dan sering membengkak mendadak.",
      "Puluhan grup WhatsApp dan dokumen yang berantakan.",
      "Koordinasi manual yang rentan menimbulkan kesalahan.",
    ],
  },
  {
    title: "Solusi EOHub",
    Icon: CheckCircle2,
    tone: "text-white",
    items: [
      "Satu pintu untuk ribuan vendor berkualitas tinggi.",
      "Transparansi harga total sesuai anggaran.",
      "Satu dashboard untuk jadwal, dokumen, dan percakapan.",
      "Perencanaan yang lebih tenang, rapi, dan profesional.",
    ],
  },
];

export default function HowItWorksPage() {
  return (
    <SiteLayout activeHref="/how-it-works">
      <main>
        <section className="bg-canvas py-[76px] min-[621px]:py-[92px]">
          <Container>
            <div className="mx-auto max-w-[760px] text-center">
              <span className="inline-flex items-center gap-2 rounded-full bg-[#e8edff] px-4 py-2 text-[11px] font-semibold text-electric">
                <Sparkles size={14} aria-hidden="true" />
                Metode Perencanaan Modern
              </span>
              <h1 className="mt-5 text-[clamp(36px,6vw,58px)] font-bold leading-[1.14] tracking-[-.05em] text-navy">
                Cara Kerja <span className="text-electric">EOHub</span>
              </h1>
              <p className="mx-auto mt-5 max-w-[650px] text-sm leading-[1.8] text-muted min-[621px]:text-base">
                Merencanakan acara impian kini semudah mengobrol dengan seorang
                ahli. Kami menggabungkan kecanggihan teknologi dengan sentuhan
                personal dari konsultan profesional.
              </p>
              <div className="mt-7 flex flex-wrap justify-center gap-3">
                <ActionLink href="/packages" variant="dark">
                  Mulai Konsultasi Gratis
                  <ArrowRight className="ml-2" size={16} aria-hidden="true" />
                </ActionLink>
                <a
                  className="inline-flex min-h-[46px] items-center justify-center rounded-[10px] border border-line px-[22px] text-[13px] font-semibold text-navy transition hover:border-navy hover:bg-white"
                  href="#steps"
                  aria-label="Lihat ringkasan demo melalui empat langkah EOHub"
                >
                  Lihat Video Demo
                </a>
              </div>
            </div>
          </Container>
        </section>

        <section className="bg-white py-[68px] min-[621px]:py-[88px]" id="steps">
          <Container>
            <div className="mb-12">
              <SectionHeading
                centered
                title="4 Langkah Menuju Acara Sempurna"
              />
            </div>
            <ol className="grid gap-10 min-[621px]:grid-cols-2 min-[901px]:grid-cols-4 min-[901px]:gap-7">
              {steps.map(({ title, description, Icon }, index) => (
                <li className="text-center" key={title}>
                  <span className="mx-auto grid size-[62px] place-items-center rounded-[16px] bg-[#f2f4f6] text-electric">
                    <Icon size={25} strokeWidth={1.8} aria-hidden="true" />
                  </span>
                  <span className="mx-auto mt-4 grid size-6 place-items-center rounded-full bg-navy text-[11px] font-bold text-white">
                    {index + 1}
                  </span>
                  <h2 className="mb-2 mt-3 text-[15px] font-semibold text-navy">
                    {title}
                  </h2>
                  <p className="mx-auto max-w-[250px] text-xs leading-[1.75] text-muted">
                    {description}
                  </p>
                </li>
              ))}
            </ol>
          </Container>
        </section>

        <section className="bg-canvas py-[68px] min-[621px]:py-[88px]">
          <Container className="grid items-center gap-10 min-[901px]:grid-cols-2 min-[901px]:gap-16">
            <div className="relative min-h-[260px] overflow-hidden rounded-[24px] shadow-[0_20px_40px_rgb(0_10_36_/_12%)] min-[621px]:min-h-[360px]">
              <Image
                src="/images/how-it-works/budget-dashboard.jpg"
                alt="Dashboard EOHub dengan ringkasan anggaran dan alokasi biaya acara"
                fill
                sizes="(max-width: 900px) 100vw, 50vw"
                className="object-cover"
              />
              <div className="absolute -bottom-1 right-4 flex items-center gap-2 rounded-[12px] bg-[#ffd790] px-4 py-3 text-navy shadow-lg min-[621px]:right-[-8px]">
                <span className="grid size-8 place-items-center rounded-full bg-white/70">
                  <Check size={17} aria-hidden="true" />
                </span>
                <span>
                  <strong className="block text-sm">15%</strong>
                  <small className="text-[10px]">Rata-rata penghematan</small>
                </span>
              </div>
            </div>
            <div className="min-[901px]:pl-2">
              <p className="mb-3 text-[10px] font-bold uppercase tracking-[.14em] text-electric">
                Efisiensi Finansial
              </p>
              <h2 className="text-[clamp(28px,4vw,40px)] font-semibold leading-[1.2] tracking-[-.04em] text-navy">
                Smart Budgeting: Optimasi Tiap Rupiah
              </h2>
              <p className="mt-4 text-sm leading-[1.8] text-muted">
                EOHub membantu Anda mencari nilai terbaik, bukan hanya harga
                termurah. Bandingkan alokasi anggaran dan pilih layanan yang
                paling berarti untuk pengalaman para tamu.
              </p>
              <ul className="mt-6 grid gap-3 text-[13px] text-[#424b59]">
                {[
                  "Deteksi biaya tersembunyi secara otomatis.",
                  "Harga terintegrasi untuk berbagai kebutuhan acara.",
                  "Rincian alokasi dana yang mudah dipahami.",
                ].map((item) => (
                  <li className="flex items-start gap-3" key={item}>
                    <CheckCircle2
                      size={16}
                      className="mt-0.5 shrink-0 text-electric"
                      aria-hidden="true"
                    />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </Container>
        </section>

        <section className="bg-white py-[68px] min-[621px]:py-[88px]">
          <Container className="grid items-center gap-10 min-[901px]:grid-cols-2 min-[901px]:gap-16">
            <div className="order-2 min-[901px]:order-1">
              <p className="mb-3 text-[10px] font-bold uppercase tracking-[.14em] text-electric">
                Kualitas Tanpa Kompromi
              </p>
              <h2 className="text-[clamp(28px,4vw,40px)] font-semibold leading-[1.2] tracking-[-.04em] text-navy">
                Kurasi Vendor &amp; Sentuhan Manusia
              </h2>
              <p className="mt-4 text-sm leading-[1.8] text-muted">
                Vendor dikurasi dengan standar kualitas EOHub, sementara
                konsultan acara membantu memastikan detail emosional dan teknis
                tidak terlewatkan.
              </p>
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <article className="rounded-[13px] border border-line p-4">
                  <ShieldCheck
                    className="mb-3 text-electric"
                    size={19}
                    aria-hidden="true"
                  />
                  <h3 className="text-xs font-semibold text-navy">
                    Vendor Terverifikasi
                  </h3>
                  <p className="mt-1 text-[11px] leading-relaxed text-muted">
                    Audit kualitas rutin untuk menjaga standar layanan.
                  </p>
                </article>
                <article className="rounded-[13px] border border-line p-4">
                  <UsersRound
                    className="mb-3 text-electric"
                    size={19}
                    aria-hidden="true"
                  />
                  <h3 className="text-xs font-semibold text-navy">
                    Pendamping Perencanaan
                  </h3>
                  <p className="mt-1 text-[11px] leading-relaxed text-muted">
                    Partner diskusi yang membantu memahami visi acara Anda.
                  </p>
                </article>
              </div>
            </div>
            <div className="relative order-1 h-[280px] overflow-hidden rounded-[24px] shadow-[0_20px_40px_rgb(0_10_36_/_12%)] min-[621px]:h-[380px] min-[901px]:order-2">
              <Image
                src="/images/how-it-works/human-consultants.jpg"
                alt="Tim EOHub mendiskusikan konsep acara bersama klien"
                fill
                sizes="(max-width: 900px) 100vw, 50vw"
                className="object-cover"
              />
              <p className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy/85 to-transparent px-5 pb-5 pt-14 text-sm font-semibold italic text-white">
                Perencanaan terstruktur, layanan tetap personal.
              </p>
            </div>
          </Container>
        </section>

        <section className="bg-canvas py-[68px] min-[621px]:py-[88px]">
          <Container>
            <div className="mb-9 text-center">
              <SectionHeading
                centered
                title="Revolusi Perencanaan"
                description="Bandingkan kerumitan lama dengan kemudahan baru bersama EOHub."
              />
            </div>
            <div className="grid gap-5 min-[768px]:grid-cols-2">
              {comparisons.map(({ title, Icon, tone, items }, index) => (
                <article
                  className={`rounded-[22px] p-5 min-[621px]:p-7 ${index === 0 ? "border border-dashed border-line bg-[#f1f3f5]" : "bg-navy text-white shadow-[0_16px_30px_rgb(0_10_36_/_15%)]"}`}
                  key={title}
                >
                  <h3 className="mb-5 flex items-center gap-3 text-sm font-semibold">
                    <Icon
                      size={18}
                      className={index === 0 ? tone : "text-electric"}
                      aria-hidden="true"
                    />
                    {title}
                  </h3>
                  <ol className="grid gap-3">
                    {items.map((item, itemIndex) => (
                      <li
                        className={`flex items-start gap-3 rounded-[10px] px-3 py-3 text-xs leading-relaxed ${index === 0 ? "bg-white text-muted" : "bg-white/[.08] text-[#e1e6f0]"}`}
                        key={item}
                      >
                        <span
                          className={`grid size-5 shrink-0 place-items-center rounded-md text-[10px] font-bold ${index === 0 ? "bg-[#fce7e7] text-[#c44747]" : "bg-white text-navy"}`}
                        >
                          {itemIndex + 1}
                        </span>
                        {item}
                      </li>
                    ))}
                  </ol>
                </article>
              ))}
            </div>
          </Container>
        </section>

        <section className="bg-canvas pb-[72px] pt-5 min-[621px]:pb-[92px]">
          <Container>
            <div className="rounded-[24px] border border-navy bg-[#142344] px-5 py-12 text-center text-white min-[621px]:rounded-[32px] min-[621px]:py-[68px]">
              <Rocket
                className="mx-auto mb-4 text-gold"
                size={24}
                aria-hidden="true"
              />
              <h2 className="text-[clamp(26px,4vw,38px)] font-bold tracking-[-.04em]">
                Siap Mewujudkan Acara Impian?
              </h2>
              <p className="mx-auto mt-3 max-w-[580px] text-xs leading-relaxed text-[#c3ccdc]">
                Bergabunglah dengan klien yang merasakan kemudahan merencanakan
                acara bersama EOHub.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <ActionLink href="/packages" variant="blue">
                  Mulai Rencanakan Acara
                </ActionLink>
                <ActionLink href="/#final-cta" variant="glass">
                  Hubungi Tim Kami
                </ActionLink>
              </div>
            </div>
          </Container>
        </section>
      </main>
    </SiteLayout>
  );
}
