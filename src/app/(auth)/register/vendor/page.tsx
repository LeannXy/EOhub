import type { Metadata } from "next";
import AuthRegisterPage from "@/components/shared/auth-register-page";

export const metadata: Metadata = {
  title: "Registrasi Vendor - EOHub",
};

export default function Page() {
  return <AuthRegisterPage initialRole="Vendor" />;
}
