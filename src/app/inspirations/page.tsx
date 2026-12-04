import type { Metadata } from "next";
import InspirationsPage from "@/components/pages/inspirations-page";

export const metadata: Metadata = {
  title: "Inspirasi Acara EOHub",
  description:
    "Jelajahi konsep acara yang dikurasi untuk pernikahan, konferensi, dan momen spesial bersama EOHub.",
};

export default function Page() {
  return <InspirationsPage />;
}
