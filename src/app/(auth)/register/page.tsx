import type { Metadata } from "next";
import AuthRegisterPage from "@/components/shared/auth-register-page";

export const metadata: Metadata = {
  title: "Buat Akun - EOHub",
  description: "Pilih jenis akun EOHub yang ingin dibuat.",
};

export default function Page() {
  return <AuthRegisterPage />;
}
