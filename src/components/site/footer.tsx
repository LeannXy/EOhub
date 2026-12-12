import Link from "next/link";
import { footerGroups } from "./data";
import { Container } from "./ui";

export default function Footer() {
  return (
    <footer className="bg-navy text-white" id="footer">
      <Container>
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 py-12 min-[621px]:grid-cols-[repeat(4,minmax(0,1fr))] min-[621px]:gap-x-7 min-[621px]:gap-y-10 min-[621px]:py-[62px]">
          <div className="col-span-full min-[621px]:col-span-1">
            <Link
              className="text-[36px] font-semibold leading-none tracking-[-1.8px] text-white"
              href="/#hero"
            >
              EO<span className="text-white">Hub</span>
            </Link>
            <p className="mb-5 mt-5 max-w-[250px] text-[12px] leading-[1.5] text-[#b6bfd0]">
              Rencanakan acara, temukan vendor, dan kelola kebutuhan acara Anda
              melalui satu platform.
            </p>
            <div>
              <p className="sr-only mb-2.5 text-[10px] font-semibold uppercase tracking-[.08em] text-white">
                Ikuti EOHub
              </p>
              <nav className="flex gap-3" aria-label="Media sosial EOHub">
                <a
                  className="grid size-[30px] place-items-center rounded-full border border-[#526078] text-white transition-colors hover:border-white hover:bg-white hover:text-navy"
                  href="https://www.facebook.com/eohub"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="EOHub di Facebook"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="size-[14px] fill-current"
                    aria-hidden="true"
                  >
                    <path d="M13.5 21v-8.2h2.8l.4-3.2h-3.2V7.5c0-.9.3-1.6 1.6-1.6h1.7V3.1c-.3 0-1.4-.1-2.6-.1-2.6 0-4.4 1.6-4.4 4.5v2.1H7v3.2h2.8V21h3.7z" />
                  </svg>
                </a>
                <a
                  className="grid size-[30px] place-items-center rounded-full border border-[#526078] text-white transition-colors hover:border-white hover:bg-white hover:text-navy"
                  href="https://www.instagram.com/eohub"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="EOHub di Instagram"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="size-[14px] fill-none stroke-current stroke-2"
                    aria-hidden="true"
                  >
                    <rect x="3" y="3" width="18" height="18" rx="5" />
                    <circle cx="12" cy="12" r="4" />
                    <circle cx="17.5" cy="6.5" r="0.75" className="fill-current stroke-none" />
                  </svg>
                </a>
                <a
                  className="grid size-[30px] place-items-center rounded-full border border-[#526078] text-white transition-colors hover:border-white hover:bg-white hover:text-navy"
                  href="https://www.linkedin.com/company/eohub"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="EOHub di LinkedIn"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="size-[14px] fill-current"
                    aria-hidden="true"
                  >
                    <path d="M5.2 8.6a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6ZM3.7 10h3v10h-3zM9 10h2.9v1.4h.1a3.2 3.2 0 0 1 2.9-1.6c3.1 0 3.7 2 3.7 4.6V20h-3v-5c0-1.2 0-2.7-1.7-2.7s-2 1.3-2 2.6V20H9z" />
                  </svg>
                </a>
              </nav>
            </div>
          </div>
          {footerGroups.map((group) => (
            <div key={group.heading}>
              <h2 className="mb-4 mt-0 text-[12px] font-semibold text-white min-[621px]:mb-5">
                {group.heading}
              </h2>
              <ul className="m-0 grid list-none gap-3 p-0">
                {group.links.map((item) => (
                  <li key={item.label}>
                    <Link
                      className="text-[12px] leading-[1.5] text-[#b6bfd0] transition-colors hover:text-white"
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
        <div className="flex min-h-14 flex-col justify-center gap-2 border-t border-[#26314a] py-[15px] text-[11px] text-[#aab4c6] min-[621px]:flex-row min-[621px]:items-center min-[621px]:justify-between min-[621px]:gap-5 min-[621px]:py-0">
          <p className="m-0">© 2026 EOHub. Hak cipta dilindungi.</p>
          <p className="m-0">Platform perencanaan acara di Indonesia.</p>
        </div>
      </Container>
      <div
        aria-hidden="true"
        className="h-[calc(64px+env(safe-area-inset-bottom))] min-[901px]:hidden"
      />
    </footer>
  );
}
