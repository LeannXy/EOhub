
import Image from "next/image";
import Link from "next/link";

export default function AuthBranding({ className = "" }: { className?: string }) {
  return (
    <aside className={`relative h-full w-full overflow-hidden bg-[#0e1b35] text-white ${className}`}>

      {/* Background Image */}
      <Image
        src="/images/auth-login-panel-stitch.jpg"
        alt="Suasana perayaan acara dengan tamu dan meja jamuan"
        fill
        priority
        sizes="50vw"
        className="object-cover object-center"
      />

      {/* Background Overlay */}
      <div className="absolute inset-0 bg-[#0e1b35]/40" />

      {/* Branding Layout */}
      <div className="relative z-10 h-full w-full">

        <Link
          href="/"
          aria-label="EOHub, kembali ke beranda"
          className="absolute left-16 top-16 text-[30px] font-bold tracking-[-.04em] text-white"
        >
          EOHub
        </Link>

        <div className="absolute bottom-16 left-16 right-12 max-w-[520px]">
          <h2 className="text-[clamp(36px,3.4vw,48px)] font-bold leading-[1.2] tracking-[-.02em] text-white">
            Semua kebutuhan acara Anda, dalam satu tempat.
          </h2>
          <p className="mt-5 max-w-[430px] text-[18px] leading-[1.6] text-[#bac6e8]">
            Executive Orchestration Systems.
            <br />
            Professional event management made effortless.
          </p>
        </div>
      </div>
    </aside>
  );
}
