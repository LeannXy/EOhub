import type { Metadata } from "next";
import AuthLoginPage from "@/components/shared/auth-login-page";

export const metadata: Metadata = {
  title: "Masuk - EOHub",
  description:
    "Masuk ke EOHub sebagai User, Vendor, atau Partner.",
};

export default function Page() {
  return <AuthLoginPage />;
}
