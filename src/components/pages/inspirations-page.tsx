import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { ActionLink, Container, SectionHeading } from "../site/ui";
import SiteLayout from "../site/site-layout";
import { moods, stylists } from "./inspirations/data";
import InspirationBrowser from "./inspirations/inspiration-browser";

export default function InspirationsPage() {
  return (
    <SiteLayout activeHref="/inspirations">
      <main>
        <section className="bg-canvas pb-6 pt-[66px] text-center min-[621px]:pt-[88px]">
          <Container>
            <p className="text-[10px] font-semibold uppercase tracking-[.2em] text-electric">
              Unlimited Inspiration
            </p>
            <h1 className="mx-auto mt-3 max-w-[750px] text-[clamp(36px,6vw,58px)] font-bold leading-[1.1] tracking-[-.05em] text-navy">
              Inspirasi Acara Tanpa Batas
            </h1>
            <p className="mx-auto mt-4 max-w-[650px] text-sm leading-[1.75] text-muted">
              Temukan konsep estetika yang dikurasi untuk pernikahan,
              konferensi korporat, hingga gala eksklusif. Keindahan ada dalam
              setiap detail koordinasi.
            </p>
          </Container>
        </section>

        <div id="gallery">
          <InspirationBrowser />
        </div>

        <section className="bg-navy py-[68px] text-white min-[621px]:py-[88px]" id="moods">
          <Container>
            <div className="mb-8 max-w-[620px]">
              <h2 className="text-[clamp(30px,4vw,40px)] font-bold tracking-[-.04em]">
                Browse by Mood
              </h2>
              <p className="mt-3 text-xs leading-[1.75] text-[#c5cee0]">
                Warna mendefinisikan emosi acara Anda. Pilih skema warna yang
                sesuai dengan narasi brand atau momen spesial Anda.
              </p>
            </div>
            <div className="grid gap-3 min-[621px]:grid-cols-2 min-[901px]:grid-cols-4">
              {moods.map((mood) => (
                <article
                  className="rounded-[13px] border border-white/10 bg-white/[.06] p-4 transition hover:-translate-y-1 hover:bg-white/[.09]"
                  key={mood.title}
                >
                  <div
                    className="mb-3 flex h-9 overflow-hidden rounded-[7px] border border-white/20"
                    aria-label={`Palet warna ${mood.title}`}
                    role="img"
                  >
                    {mood.colors.map((color) => (
                      <span
                        className="flex-1"
                        key={color}
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                  <h3 className="text-xs font-semibold">{mood.title}</h3>
                  <p className="mt-1 text-[10px] leading-relaxed text-[#c5cee0]">
                    {mood.description}
                  </p>
                </article>
              ))}
            </div>
          </Container>
        </section>

        <section className="bg-white py-[62px] min-[621px]:py-[80px]">
          <Container>
            <div className="mb-8 text-center">
              <SectionHeading
                centered
                title="Curated Stylists & Planners"
                description="Tangan-tangan kreatif di balik inspirasi ini."
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              {stylists.map((stylist) => (
                <article
                  className="flex items-center gap-3 rounded-[13px] border border-line bg-canvas p-4"
                  key={stylist.name}
                >
                  <div className="relative size-[52px] shrink-0 overflow-hidden rounded-full">
                    <Image
                      src={stylist.image}
                      alt=""
                      fill
                      sizes="52px"
                      className="object-cover"
                    />
                  </div>
                  <div>
                    <h3 className="text-xs font-semibold text-navy">
                      {stylist.name}
                    </h3>
                    <p className="mt-1 text-[10px] text-muted">
                      {stylist.role}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </Container>
        </section>

        <section className="bg-canvas pb-[72px] pt-3 min-[621px]:pb-[92px]">
          <Container>
            <div className="rounded-[24px] border border-navy bg-[#07132d] px-5 py-12 text-center text-white min-[621px]:rounded-[32px] min-[621px]:py-[68px]">
              <h2 className="text-[clamp(28px,4vw,42px)] font-bold tracking-[-.04em]">
                Wujudkan Inspirasi Anda Hari Ini
              </h2>
              <p className="mx-auto mt-3 max-w-[580px] text-xs leading-relaxed text-[#c5cee0]">
                Gunakan inspirasi ini sebagai dasar perencanaan, lalu sesuaikan
                kebutuhan Anda melalui paket acara EOHub.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <ActionLink href="/packages" variant="blue">
                  Mulai Rencanakan
                  <ArrowRight className="ml-2" size={15} aria-hidden="true" />
                </ActionLink>
                <ActionLink href="/how-it-works" variant="glass">
                  Pelajari Cara Kerja
                </ActionLink>
              </div>
            </div>
          </Container>
        </section>
      </main>
    </SiteLayout>
  );
}
