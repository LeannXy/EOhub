import Link from "next/link";
import type { ReactNode } from "react";

const buttonStyles = {
  dark: "border-transparent bg-navy text-white",
  blue: "border-transparent bg-electric text-white shadow-[0_10px_24px_rgb(0_81_213_/_20%)] hover:bg-[#0047bd]",
  outline:
    "border-[#cbd1db] bg-transparent text-navy hover:border-navy hover:bg-white",
  package:
    "border-[#cbd1db] bg-white text-navy hover:border-navy hover:bg-navy hover:text-white",
  glass:
    "border-white/25 bg-white/10 text-white hover:bg-white/20",
};

export const sectionSpacing =
  "py-[72px] min-[621px]:py-[88px] min-[901px]:py-28";

export function Container({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`mx-auto w-[calc(100%-32px)] max-w-[1280px] min-[621px]:w-[calc(100%-48px)] min-[901px]:max-w-[1280px] min-[901px]:w-[calc(100%-56px)] min-[1051px]:w-[calc(100%-80px)] max-[900px]:max-w-[720px] ${className}`}
    >
      {children}
    </div>
  );
}

export function SectionHeading({
  title,
  description,
  centered = false,
}: {
  title: string;
  description?: string;
  centered?: boolean;
}) {
  return (
    <div className={centered ? "text-center" : ""}>
      <h2 className="mb-[14px] text-[clamp(30px,3.2vw,42px)] font-bold leading-[1.2] tracking-[-.045em] text-navy max-[620px]:text-[30px]">
        {title}
      </h2>
      {description && (
        <p
          className={`max-w-[620px] text-[14px] leading-[1.75] text-muted max-[620px]:text-[12px] ${centered ? "mx-auto" : ""}`}
        >
          {description}
        </p>
      )}
    </div>
  );
}

export function ActionLink({
  href,
  variant,
  children,
  className = "",
  compact = false,
  quiet = false,
  square = false,
}: {
  href: string;
  variant: keyof typeof buttonStyles;
  children: ReactNode;
  className?: string;
  compact?: boolean;
  quiet?: boolean;
  square?: boolean;
}) {
  return (
    <Link
      href={href}
      className={`inline-flex items-center justify-center border font-semibold leading-[1.2] ${compact ? `min-h-10 ${square ? "rounded-none" : "rounded-[9px]"} px-4 text-[12px]` : `min-h-[46px] ${square ? "rounded-none" : "rounded-[10px]"} px-[22px] text-[13px] max-[620px]:min-h-[44px]`} ${quiet ? "transition-colors" : "transition duration-200 hover:-translate-y-0.5 active:translate-y-0"} ${variant === "dark" && !quiet ? "hover:shadow-[0_10px_24px_rgb(0_10_36_/_17%)]" : ""} ${buttonStyles[variant]} ${className}`}
    >
      {children}
    </Link>
  );
}
