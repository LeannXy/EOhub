import type { Metadata } from "next";
import RegisterPage from "@/components/auth/register-page";

export const metadata: Metadata = {
  title: "Buat Akun - EOHub",
  description:
    "Pilih jenis akun EOHub dan mulai registrasi User, Vendor, atau Partner.",
};

export default function Page() {
  return <RegisterPage />;
}
