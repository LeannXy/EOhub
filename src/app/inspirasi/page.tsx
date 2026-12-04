import type { Metadata } from "next";
import ContentHub from "@/components/pages/inspirasi/content-hub";

export const metadata: Metadata = {
  title: "Event Guide & Inspirasi - EOHub",
  description:
    "Temukan inspirasi, panduan praktis, dan informasi perencanaan acara EOHub.",
};

export default function Page() {
  return <ContentHub />;
}
