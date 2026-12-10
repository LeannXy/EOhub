import type { Metadata } from "next";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Pratinjau Daftar Tamu | EOHub",
  description: "Pratinjau halaman daftar tamu EOHub dengan data contoh.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function Page() {
  redirect("/dashboard");
}
