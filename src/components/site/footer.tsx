import { AtSign, Globe, Share2 } from "lucide-react";
import Link from "next/link";
import { footerGroups } from "./data";
import { Container } from "./ui";

export default function Footer() {
  return (
    <footer className="bg-navy text-white" id="footer">
      <Container>
        <div className="grid grid-cols-2 gap-x-[22px] gap-y-9 py-12 min-[621px]:grid-cols-[1.5fr_1fr_1fr_1fr] min-[621px]:gap-[52px] min-[621px]:py-[62px]">
          <div className="col-span-full min-[621px]:col-span-1">
            <Link
              className="text-[26px] font-bold tracking-[-1.3px] text-white"
              href="/#hero"
            >
              EO<span className="text-[#b9c6ea]">Hub</span>
            </Link>
            <p className="mb-5 mt-4 max-w-[250px] text-[11px] leading-[1.7] text-[#b6bfd0]">
              Platform all-in-one untuk manajemen acara profesional di
              Indonesia.
            </p>
            <div
              className="flex gap-[9px]"
              role="group"
              aria-label="Navigasi EOHub"
            >
              <Link
                className="grid size-8 place-items-center rounded-full border border-[#36415a] text-white transition hover:border-electric hover:bg-electric"
                href="/#hero"
                aria-label="Kembali ke beranda"
              >
                <Globe size={17} aria-hidden="true" />
              </Link>
              <Link
                className="grid size-8 place-items-center rounded-full border border-[#36415a] text-white transition hover:border-electric hover:bg-electric"
                href="/packages"
                aria-label="Jelajahi paket acara"
              >
                <Share2 size={16} aria-hidden="true" />
              </Link>
              <Link
                className="grid size-8 place-items-center rounded-full border border-[#36415a] text-white transition hover:border-electric hover:bg-electric"
                href="/#final-cta"
                aria-label="Hubungi EOHub"
              >
                <AtSign size={16} aria-hidden="true" />
              </Link>
            </div>
          </div>
          {footerGroups.map((group) => (
            <div key={group.heading}>
              <h2 className="mb-[14px] mt-1 text-xs font-semibold text-white min-[621px]:mb-[18px]">
                {group.heading}
              </h2>
              <ul className="m-0 grid list-none gap-3 p-0">
                {group.links.map((item) => (
                  <li key={item.label}>
                    <Link
                      className="text-[10px] text-[#b6bfd0] transition-colors hover:text-white"
                      href={item.href}
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="flex min-h-14 flex-col justify-center gap-2 border-t border-[#26314a] py-[15px] text-[9px] text-[#aab4c6] min-[621px]:flex-row min-[621px]:items-center min-[621px]:justify-between min-[621px]:gap-5 min-[621px]:py-0">
          <p className="m-0">© 2024 EOHub. All rights reserved.</p>
          <div className="flex gap-[9px]">
            <span>Bahasa Indonesia</span>
            <span>·</span>
            <span>IDR - Rupiah</span>
          </div>
        </div>
      </Container>
    </footer>
  );
}
