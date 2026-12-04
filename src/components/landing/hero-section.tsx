import Image from "next/image";
import Link from "next/link";
import { Building2, Heart, Sparkles } from "lucide-react";
import { Container } from "../site/ui";

export default function HeroSection() {
  return (
    <section
      className="overflow-hidden bg-canvas pb-[76px] pt-[58px] min-[621px]:pb-[88px] min-[621px]:pt-[72px] min-[901px]:pb-28 min-[901px]:pt-[88px]"
      id="hero"
    >
      <Container className="grid grid-cols-1 items-center gap-[42px] min-[901px]:grid-cols-[minmax(0,.94fr)_minmax(0,1.06fr)] min-[901px]:gap-[clamp(44px,6vw,82px)]">
        <div className="relative z-10">
          <p className="mb-[18px] flex items-center gap-[9px] text-[10px] font-semibold tracking-[.025em] text-[#68707d] min-[621px]:mb-6 min-[621px]:text-xs">
            <span className="size-[7px] rounded-full bg-electric shadow-[0_0_0_4px_rgb(0_81_213_/_10%)]" />
            Platform event organizer & manajemen vendor
          </p>
          <h1 className="m-0 text-[clamp(39px,11vw,52px)] font-bold leading-[1.12] tracking-[-.055em] text-navy min-[621px]:text-[clamp(44px,5vw,64px)]">
            Rencanakan Acara
            <br />
            <span className="text-electric">Tanpa Ribet</span>
          </h1>
          <p className="my-0 mb-6 mt-[18px] max-w-[520px] text-[14px] leading-[1.75] text-muted min-[621px]:mb-[30px] min-[621px]:mt-6 min-[621px]:text-base">
            Tentukan jenis acara dan anggaran Anda. EOHub akan membantu
            menyiapkan venue, vendor, biaya, dan pelaksanaannya dalam satu
            platform.
          </p>
          <div className="flex flex-wrap gap-[10px] min-[621px]:gap-[14px]">
            <Link
              className="inline-flex min-h-[44px] items-center justify-center rounded-[10px] bg-navy px-[15px] text-[11px] font-semibold text-white transition hover:-translate-y-0.5 hover:shadow-[0_10px_24px_rgb(0_10_36_/_17%)] min-[621px]:min-h-[46px] min-[621px]:px-[22px] min-[621px]:text-[13px]"
              href="/packages"
            >
              Buat Rencana Acara
            </Link>
            <a
              className="inline-flex min-h-[44px] items-center justify-center rounded-[10px] border border-[#cbd1db] bg-transparent px-[15px] text-[11px] font-semibold text-navy transition hover:border-navy hover:bg-white min-[621px]:min-h-[46px] min-[621px]:px-[22px] min-[621px]:text-[13px]"
              href="/how-it-works"
            >
              Lihat Cara Kerja
            </a>
          </div>
        </div>

        <div
          className="relative mx-auto h-[310px] w-full min-[621px]:h-[410px] min-[901px]:mx-0 min-[901px]:h-[450px] min-[1051px]:h-[540px]"
          role="group"
          aria-label="Inspirasi acara EOHub"
        >
          <div className="absolute right-[2%] top-0 h-[71%] w-[79%] rotate-[2deg] overflow-hidden rounded-[20px] shadow-[0_24px_50px_rgb(0_10_36_/_16%)] min-[621px]:rounded-[28px]">
            <Image
              src="/images/landing/hero-wedding.jpg"
              alt="Ballroom pernikahan dengan lampu kristal dan dekorasi bunga"
              fill
              loading="eager"
              sizes="(max-width: 900px) 90vw, 40vw"
              className="object-cover"
            />
          </div>
          <div className="absolute bottom-0 left-[3%] z-[1] h-[60%] w-[69%] overflow-hidden rounded-[20px] border-[5px] border-white shadow-[0_24px_50px_rgb(0_10_36_/_16%)] min-[621px]:rounded-[28px] min-[901px]:border-[8px]">
            <Image
              src="/images/landing/hero-corporate.jpg"
              alt="Networking profesional di acara korporat"
              fill
              sizes="(max-width: 900px) 75vw, 34vw"
              className="object-cover"
            />
          </div>

          <div className="absolute left-[-2%] top-[24%] z-[2] flex items-center gap-2 rounded-[11px] border border-white/70 bg-white/85 px-[10px] py-[9px] shadow-[0_12px_30px_rgb(0_10_36_/_13%)] backdrop-blur-[14px] min-[621px]:left-[-5%] min-[621px]:gap-3 min-[621px]:rounded-[14px] min-[621px]:px-[15px] min-[621px]:py-3">
            <span className="grid size-7 shrink-0 place-items-center rounded-[9px] bg-[#fff0cf] text-[#9a6200] min-[621px]:size-[34px]">
              <Heart size={18} aria-hidden="true" />
            </span>
            <span className="grid gap-1">
              <strong className="text-[9px] font-bold text-navy min-[621px]:text-[11px]">
                Wedding 500 tamu
              </strong>
              <small className="text-[8px] text-muted min-[621px]:text-[10px]">
                mulai Rp75 juta
              </small>
            </span>
          </div>
          <div className="absolute bottom-[23%] right-[-2%] z-[2] flex items-center gap-2 rounded-[11px] border border-white/70 bg-white/85 px-[10px] py-[9px] shadow-[0_12px_30px_rgb(0_10_36_/_13%)] backdrop-blur-[14px] min-[621px]:bottom-[26%] min-[621px]:gap-3 min-[621px]:rounded-[14px] min-[621px]:px-[15px] min-[621px]:py-3">
            <span className="grid size-7 shrink-0 place-items-center rounded-[9px] bg-blue-soft text-electric min-[621px]:size-[34px]">
              <Building2 size={18} aria-hidden="true" />
            </span>
            <span className="grid gap-1">
              <strong className="text-[9px] font-bold text-navy min-[621px]:text-[11px]">
                Corporate gathering
              </strong>
              <small className="text-[8px] text-muted min-[621px]:text-[10px]">
                mulai Rp45 juta
              </small>
            </span>
          </div>
          <div className="absolute bottom-[-14px] left-1/2 z-[2] flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-[14px] bg-navy px-3 py-[10px] text-[8px] font-bold tracking-[.04em] text-white shadow-xl min-[621px]:bottom-[-16px] min-[621px]:gap-3 min-[621px]:px-[18px] min-[621px]:py-[13px] min-[621px]:text-[10px]">
            <Sparkles size={17} className="text-gold" aria-hidden="true" />
            <span>Paket sesuai anggaran</span>
          </div>
        </div>
      </Container>
    </section>
  );
}
