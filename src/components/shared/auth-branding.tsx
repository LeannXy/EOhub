
import Image from "next/image";
import { AuthLogo } from "../ui/auth-controls";

export default function AuthBranding() {
  return (
    <aside className="relative hidden h-full min-h-screen w-full overflow-hidden bg-navy text-white lg:block">

      {/* Background Image */}
      <Image
        src="/images/auth-login-panel.png"
        alt="Suasana perayaan acara dengan tamu dan meja jamuan"
        fill
        priority
        sizes="50vw"
        className="object-cover object-center"
      />

      {/* Background Overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-transparent to-black/25" />

      {/* Branding Layout */}
      <div className="relative z-10 h-full w-full">

        {/* Logo */}
        <div className="absolute left-6 top-6 xl:left-8 xl:top-8">
          <AuthLogo onDark />
        </div>

        {/* Every Event */}
        <Image
          src="/images/auth-every-event.png"
          alt="Every Event, One Hub."
          width={275}
          height={78}
          className="absolute right-[6%] top-[15%] h-auto w-[clamp(145px,17vw,235px)]"
        />

        {/* Create Your Moment */}
        <Image
          src="/images/auth-create-moment.png"
          alt="Create Your Moment."
          width={279}
          height={81}
          className="absolute left-[7%] top-[30%] h-auto w-[clamp(150px,17vw,235px)]"
        />

        {/* Plan Book Celebrate */}
        <Image
          src="/images/auth-plan.png"
          alt="Plan. Book. Celebrate."
          width={267}
          height={73}
          className="absolute left-[7%] bottom-[10%] h-auto w-[clamp(145px,16vw,225px)]"
        />

        {/* Main Heading */}
        <div className="absolute left-[7%] top-[43%] max-w-[400px]">
          <h2 className="text-[clamp(25px,2.7vw,36px)] font-medium leading-[1.12] tracking-[-.04em] text-white">
            Sesuaikan kebutuhan
            <br />
            acara Anda
          </h2>

          <p className="mt-3 max-w-[390px] text-[11px] leading-[1.65] text-white/90">
            Rencanakan, kelola, dan jalankan pengalaman acara melalui
            ekosistem EOHub yang terstruktur.
          </p>
        </div>

        {/* Make It Happen - Single Asset */}
        <Image
          src="/images/auth-make-it-happen.png"
          alt="Make It Happen."
          width={242}
          height={73}
          className="absolute right-[7%] top-[76%] h-auto w-[clamp(145px,15vw,210px)]"
        />

        {/* Footer */}
        <p className="absolute bottom-6 left-6 text-[10px] text-white/80 xl:bottom-8 xl:left-8">
          © 2026 EOHub
        </p>
      </div>
    </aside>
  );
}
