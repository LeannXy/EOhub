import type { Metadata } from "next";
import LandingPage from "@/components/landing/landing-page";

export const metadata: Metadata = {
  title: "EOHub — Rencanakan Acara Tanpa Ribet",
  description:
    "Rencanakan acara, temukan vendor, dan pantau persiapan dalam satu platform bersama EOHub.",
};

export default function HomePage() {
  return <LandingPage />;
}
