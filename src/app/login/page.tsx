import type { Metadata } from "next";
import LoginPage from "@/components/auth/login-page";

export const metadata: Metadata = {
  title: "Masuk - EOHub",
  description:
    "Masuk ke EOHub sebagai User, Vendor, atau Partner melalui tampilan frontend.",
};

export default function Page() {
  return <LoginPage />;
}
