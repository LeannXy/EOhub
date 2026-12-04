import type { Metadata } from "next";
import HowItWorksPage from "@/components/pages/how-it-works-page";

export const metadata: Metadata = {
  title: "Cara Kerja EOHub",
  description:
    "Kenali empat langkah EOHub dalam membantu Anda menyusun acara, memilih vendor, dan memantau persiapannya.",
};

export default function Page() {
  return <HowItWorksPage />;
}
