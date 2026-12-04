import Image from "next/image";
import Link from "next/link";

export default function AuthBranding() {
  return (
    <aside className="relative hidden min-h-screen overflow-hidden bg-navy text-white lg:block lg:w-1/2">
      <Image
        src="/images/landing/hero-corporate.jpg"
        alt="Suasana pertemuan bisnis dan acara profesional"
        fill
        priority
        sizes="50vw"
        className="object-cover"
      />
      <div className="absolute inset-0 bg-navy/70" />
      <div className="relative z-10 flex min-h-screen flex-col justify-between p-12 xl:p-16">
        <Link
          href="/"
          className="inline-flex w-fit items-center gap-2 text-white"
          aria-label="EOHub, kembali ke beranda"
        >
          <span className="grid size-10 place-items-center rounded-[12px] bg-white text-sm font-bold text-navy">
            EO
          </span>
          <span className="text-xl font-bold">EOHub</span>
        </Link>
        <div className="max-w-[520px] pb-14">
          <p className="mb-4 text-[11px] font-semibold uppercase tracking-[.18em] text-gold">
            EOHub
          </p>
          <h2 className="text-[clamp(38px,4.2vw,52px)] font-bold leading-[1.12] tracking-[-.04em]">
            Semua kebutuhan acara Anda, dalam satu tempat.
          </h2>
          <p className="mt-5 max-w-[480px] text-sm leading-[1.8] text-[#d4dbea]">
            Rencanakan, kelola, dan jalankan pengalaman acara melalui ekosistem
            EOHub yang terstruktur.
          </p>
        </div>
      </div>
    </aside>
  );
}
