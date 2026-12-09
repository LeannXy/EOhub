import type { Metadata } from "next";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Acara Saya - EOHub",
  description: "Kelola seluruh rencana dan acara Anda di EOHub.",
};

export default function Page() {
  redirect("/dashboard/acara-saya");
}
