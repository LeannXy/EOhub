import type { Metadata } from "next";
import { Suspense } from "react";
import VerifyOtpPage from "@/components/shared/verify-otp-page";

export const metadata: Metadata = {
  title: "Verifikasi OTP - EOHub",
};

export default function Page() {
  return (
    <Suspense fallback={<main className="min-h-screen bg-canvas" />}>
      <VerifyOtpPage />
    </Suspense>
  );
}
