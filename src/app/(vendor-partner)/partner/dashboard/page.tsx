import type { Metadata } from "next";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Dashboard Corporate Partner - EOHub",
  description: "Kelola acara perusahaan di EOHub.",
};

export default function Page() {
  redirect("/dashboard");
}
