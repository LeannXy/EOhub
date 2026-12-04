import type { Metadata } from "next";
import AuthRegisterPage from "@/components/shared/auth-register-page";

export const metadata: Metadata = {
  title: "Registrasi Partner - EOHub",
};

export default function Page() {
  return <AuthRegisterPage initialRole="Partner" />;
}
