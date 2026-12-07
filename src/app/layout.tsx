import type { Metadata } from "next";
import { plusJakartaSans } from "@/components/site/fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "EOHub — Rencanakan Acara Tanpa Ribet",
    template: "%s | EOHub",
  },
  description:
    "Rencanakan acara, temukan vendor, dan pantau persiapan dalam satu platform bersama EOHub.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      data-scroll-behavior="smooth"
      className={`${plusJakartaSans.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-canvas font-eohub text-navy">
        {children}
      </body>
    </html>
  );
}
