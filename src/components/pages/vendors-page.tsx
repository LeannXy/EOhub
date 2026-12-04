import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  BriefcaseBusiness,
  CheckCircle2,
  ClipboardList,
  KeyRound,
  LifeBuoy,
  MapPin,
  Store,
} from "lucide-react";
import SiteLayout from "../site/site-layout";
import { ActionLink, Container, SectionHeading } from "../site/ui";

const vendorProfileItems = [
  {
    title: "Ceritakan layanan Anda",
    description:
      "Jelaskan kategori layanan, keunggulan, dan jenis acara yang biasa Anda tangani.",
    Icon: BriefcaseBusiness,
  },
  {
    title: "Tentukan area layanan",
    description:
      "Cantumkan kota operasional dan kapasitas tim agar calon kerja sama lebih mudah dipetakan.",
    Icon: MapPin,
  },
  {
    title: "Siapkan portofolio",
    description:
      "Pilih dokumentasi pekerjaan dan informasi paket yang paling mewakili kualitas usaha Anda.",
    Icon: ClipboardList,
  },
];

const onboardingSteps = [
  {
    number: "01",
    title: "Siapkan profil usaha",
    description:
      "Kumpulkan nama bisnis, kontak penanggung jawab, daftar layanan, area operasional, dan contoh pekerjaan.",
  },
  {
    number: "02",
    title: "Hubungi tim EOHub",
    description:
      "Sampaikan bahwa Anda ingin bergabung sebagai vendor, beserta ringkasan profil dan portofolio.",
  },
  {
    number: "03",
    title: "Ikuti proses konfirmasi",
    description:
      "Tim EOHub akan menjelaskan informasi tambahan, verifikasi, dan langkah akses akun sesuai kebutuhan.",
  },
];

const loginSteps = [
  {
    title: "Minta tautan akses resmi",
    description:
      "Halaman login vendor belum tersedia di frontend ini. Hubungi tim EOHub untuk arahan akses yang resmi.",
    Icon: KeyRound,
  },
  {
    title: "Gunakan email terdaftar",
    description:
      "Jika akses telah diberikan, gunakan email yang didaftarkan atau dikonfirmasi untuk usaha vendor Anda.",
    Icon: Store,
  },
  {
    title: "Ikuti petunjuk dari EOHub",
    description:
      "Proses autentikasi dan ruang kerja vendor mengikuti akses resmi dari tim; halaman panduan ini tidak meminta kata sandi.",
    Icon: BadgeCheck,
  },
];

const faqs = [
  {
    question: "Saya belum memiliki akun vendor. Apa yang perlu dilakukan?",
    answer:
      "Siapkan ringkasan usaha dan portofolio, lalu hubungi tim EOHub melalui halaman kontak. Tim akan membantu menjelaskan proses pendaftaran yang berlaku.",
  },
  {
    question: "Informasi apa yang sebaiknya saya siapkan?",
    answer:
      "Mulailah dari profil bisnis, kategori dan area layanan, kontak penanggung jawab, contoh pekerjaan, serta gambaran paket atau kisaran harga. Dokumen pendukung dapat dikonfirmasi bersama tim.",
  },
  {
    question: "Bagaimana jika saya tidak bisa masuk ke akun?",
    answer:
      "Halaman login vendor belum tersedia di frontend ini. Hubungi tim EOHub untuk memastikan status akses dan mendapatkan arahan resmi. Jangan masukkan kredensial pada tautan yang tidak dikonfirmasi.",
  },
];

export default function VendorsPage() {
  return (
    <SiteLayout
      activeHref="/vendors"
      accountLink={{ href: "#login-vendor", label: "Panduan Masuk" }}
    >
      <main>
        <section className="bg-canvas py-[64px] min-[621px]:py-[88px]">
          <Container className="grid items-center gap-10 min-[901px]:grid-cols-[1fr_.95fr] min-[901px]:gap-16">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-[#e8edff] px-4 py-2 text-[11px] font-semibold text-electric">
                <Store size={14} aria-hidden="true" />
                Kemitraan Vendor EOHub
              </span>
              <h1 className="mt-5 max-w-[650px] text-[clamp(36px,6vw,58px)] font-bold leading-[1.12] tracking-[-.05em] text-navy">
                Bawa layanan Anda ke lebih banyak acara.
              </h1>
              <p className="mt-5 max-w-[590px] text-sm leading-[1.8] text-muted min-[621px]:text-base">
                Kenalkan usaha Anda kepada tim EOHub, siapkan profil layanan
                yang jelas, dan pelajari langkah bergabung sebagai vendor.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <ActionLink href="#bergabung" variant="dark">
                  Pelajari cara bergabung
                  <ArrowRight className="ml-2" size={16} aria-hidden="true" />
                </ActionLink>
                <ActionLink href="#login-vendor" variant="outline">
                  Panduan masuk vendor
                </ActionLink>
              </div>
              <p className="mt-4 text-[11px] leading-relaxed text-muted">
                Halaman ini adalah panduan. Pendaftaran dan akses akun
                ditindaklanjuti melalui proses EOHub yang berlaku.
              </p>
            </div>

            <div className="relative min-h-[280px] overflow-hidden rounded-[24px] shadow-[0_20px_40px_rgb(0_10_36_/_12%)] min-[621px]:min-h-[390px]">
              <Image
                src="/images/how-it-works/human-consultants.jpg"
                alt="Diskusi layanan acara antara konsultan dan calon mitra"
                fill
                priority
                sizes="(max-width: 900px) 100vw, 48vw"
                className="object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy/90 via-navy/35 to-transparent px-5 pb-5 pt-20 text-white min-[621px]:px-7 min-[621px]:pb-7">
                <p className="text-[10px] font-semibold uppercase tracking-[.15em] text-[#cbd6f3]">
                  Tumbuh bersama
                </p>
                <p className="mt-1 text-lg font-semibold">
                  Layanan lokal, peluang lebih luas.
                </p>
              </div>
            </div>
          </Container>
        </section>

        <section className="bg-white py-[68px] min-[621px]:py-[88px]">
          <Container>
            <div className="mb-9 max-w-[660px]">
              <SectionHeading
                title="Mulai dari profil usaha yang kuat"
                description="Informasi yang lengkap membantu tim memahami layanan Anda dan kebutuhan acara yang paling sesuai."
              />
            </div>
            <div className="grid gap-4 min-[621px]:grid-cols-3">
              {vendorProfileItems.map(({ title, description, Icon }) => (
                <article
                  className="rounded-[18px] border border-line bg-white p-5 transition-shadow hover:shadow-[0_14px_32px_rgb(0_10_36_/_8%)] min-[621px]:p-6"
                  key={title}
                >
                  <span className="mb-5 grid size-11 place-items-center rounded-[13px] bg-[#edf2ff] text-electric">
                    <Icon size={20} strokeWidth={1.8} aria-hidden="true" />
                  </span>
                  <h2 className="text-sm font-semibold text-navy">{title}</h2>
                  <p className="mt-2 text-xs leading-[1.8] text-muted">
                    {description}
                  </p>
                </article>
              ))}
            </div>
          </Container>
        </section>

        <section
          className="bg-canvas py-[68px] min-[621px]:py-[88px]"
          id="bergabung"
        >
          <Container>
            <div className="mb-10 max-w-[680px]">
              <p className="mb-3 text-[10px] font-bold uppercase tracking-[.14em] text-electric">
                Langkah Bergabung
              </p>
              <SectionHeading
                title="Alur kemitraan yang jelas"
                description="Mulai dengan memperkenalkan usaha Anda. Tim EOHub akan membantu menjelaskan tahap berikutnya."
              />
            </div>
            <ol className="grid gap-4 min-[768px]:grid-cols-3">
              {onboardingSteps.map(({ number, title, description }) => (
                <li
                  className="rounded-[18px] border border-line bg-white p-5 min-[621px]:p-6"
                  key={number}
                >
                  <span className="mb-5 grid size-10 place-items-center rounded-full bg-navy text-xs font-bold text-white">
                    {number}
                  </span>
                  <h2 className="text-sm font-semibold text-navy">{title}</h2>
                  <p className="mt-2 text-xs leading-[1.8] text-muted">
                    {description}
                  </p>
                </li>
              ))}
            </ol>
            <div className="mt-7 flex flex-wrap items-center gap-4">
              <ActionLink href="/#final-cta" variant="blue">
                Hubungi tim EOHub
                <ArrowRight className="ml-2" size={16} aria-hidden="true" />
              </ActionLink>
              <span className="text-[11px] text-muted">
                Tidak ada formulir pendaftaran atau pengiriman data di halaman ini.
              </span>
            </div>
          </Container>
        </section>

        <section
          className="bg-white py-[68px] min-[621px]:py-[88px]"
          id="login-vendor"
        >
          <Container>
            <div className="grid gap-10 min-[901px]:grid-cols-[.8fr_1.2fr] min-[901px]:gap-16">
              <div>
                <p className="mb-3 text-[10px] font-bold uppercase tracking-[.14em] text-electric">
                  Akses Akun
                </p>
                <h2 className="text-[clamp(28px,4vw,40px)] font-semibold leading-[1.2] tracking-[-.04em] text-navy">
                  Sudah terdaftar? Ini panduan masuk vendor.
                </h2>
                <p className="mt-4 text-sm leading-[1.8] text-muted">
                  Halaman login vendor belum tersedia di frontend ini. Untuk
                  meminta informasi akses resmi, hubungi tim EOHub. Panduan ini
                  tidak memproses pendaftaran atau autentikasi.
                </p>
                <Link
                  className="mt-5 inline-flex items-center gap-2 text-[13px] font-semibold text-electric transition-colors hover:text-navy"
                  href="/#final-cta"
                >
                  Minta arahan akses
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </div>
              <ol className="grid gap-3">
                {loginSteps.map(({ title, description, Icon }, index) => (
                  <li
                    className="flex gap-4 rounded-[16px] border border-line bg-canvas p-4 min-[621px]:p-5"
                    key={title}
                  >
                    <span className="grid size-10 shrink-0 place-items-center rounded-[12px] bg-white text-electric shadow-sm">
                      <Icon size={19} aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[.1em] text-electric">
                        Langkah {index + 1}
                      </p>
                      <h3 className="mt-1 text-sm font-semibold text-navy">
                        {title}
                      </h3>
                      <p className="mt-1 text-xs leading-[1.75] text-muted">
                        {description}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
            <p className="mt-6 flex items-start gap-2 rounded-[12px] bg-[#f7f8fa] p-4 text-[11px] leading-[1.7] text-muted">
              <LifeBuoy
                className="mt-0.5 shrink-0 text-electric"
                size={16}
                aria-hidden="true"
              />
              Jika akses belum aktif atau Anda mengalami kendala, hubungi tim
              EOHub. Jangan membagikan kata sandi melalui formulir atau pesan
              publik.
            </p>
          </Container>
        </section>

        <section className="bg-canvas py-[68px] min-[621px]:py-[88px]">
          <Container className="grid gap-10 min-[901px]:grid-cols-[.75fr_1.25fr] min-[901px]:gap-16">
            <div>
              <p className="mb-3 text-[10px] font-bold uppercase tracking-[.14em] text-electric">
                Pertanyaan Umum
              </p>
              <SectionHeading title="Yang sering ditanyakan vendor" />
              <p className="mt-3 text-xs leading-[1.8] text-muted">
                Butuh arahan lebih lanjut? Tim EOHub dapat membantu menjelaskan
                proses yang sesuai dengan usaha Anda.
              </p>
              <Link
                className="mt-5 inline-flex items-center gap-2 text-[13px] font-semibold text-electric transition-colors hover:text-navy"
                href="/#final-cta"
              >
                Hubungi EOHub
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>
            <div className="grid content-start gap-3">
              {faqs.map(({ question, answer }) => (
                <details
                  className="group rounded-[14px] border border-line bg-white p-4 open:shadow-[0_8px_24px_rgb(0_10_36_/_5%)] min-[621px]:p-5"
                  key={question}
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-xs font-semibold text-navy marker:hidden">
                    {question}
                    <span className="grid size-7 shrink-0 place-items-center rounded-full bg-canvas text-electric transition-transform group-open:rotate-45">
                      <span aria-hidden="true">+</span>
                    </span>
                  </summary>
                  <p className="mb-1 mt-3 pr-9 text-xs leading-[1.8] text-muted">
                    {answer}
                  </p>
                </details>
              ))}
            </div>
          </Container>
        </section>

        <section className="bg-canvas pb-[72px] pt-3 min-[621px]:pb-[92px]">
          <Container>
            <div className="rounded-[24px] border border-navy bg-[#07132d] px-5 py-12 text-center text-white min-[621px]:rounded-[32px] min-[621px]:py-[68px]">
              <CheckCircle2
                className="mx-auto mb-4 text-gold"
                size={25}
                aria-hidden="true"
              />
              <h2 className="text-[clamp(28px,4vw,42px)] font-bold tracking-[-.04em]">
                Siap memperkenalkan usaha Anda?
              </h2>
              <p className="mx-auto mt-3 max-w-[580px] text-xs leading-relaxed text-[#c5cee0]">
                Siapkan profil layanan dan portofolio, lalu bicarakan langkah
                kemitraan berikutnya bersama tim EOHub.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <ActionLink href="/#final-cta" variant="blue">
                  Hubungi tim EOHub
                  <ArrowRight
                    className="ml-2"
                    size={15}
                    aria-hidden="true"
                  />
                </ActionLink>
                <ActionLink href="#login-vendor" variant="glass">
                  Panduan akses vendor
                </ActionLink>
              </div>
            </div>
          </Container>
        </section>
      </main>
    </SiteLayout>
  );
}
