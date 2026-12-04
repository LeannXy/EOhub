"use client";

import Link from "next/link";
import { ArrowLeft, BadgeCheck, Clock3 } from "lucide-react";
import { useEffect, useState } from "react";
import { AuthButton, AuthLogo } from "../ui/auth-controls";

export default function VerifyOtpPage() {
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [countdown, setCountdown] = useState(30);
  const [error, setError] = useState("");
  const [verified, setVerified] = useState(false);

  useEffect(() => {
    if (countdown === 0) return;
    const timer = window.setTimeout(
      () => setCountdown((current) => current - 1),
      1000,
    );
    return () => window.clearTimeout(timer);
  }, [countdown]);

  function updateOtp(index: number, value: string) {
    const digit = value.replace(/\D/g, "").slice(-1);
    setOtp((current) =>
      current.map((item, itemIndex) => (itemIndex === index ? digit : item)),
    );
    if (digit && index < 5) {
      document
        .querySelector<HTMLInputElement>(`[data-otp-index="${index + 1}"]`)
        ?.focus();
    }
  }

  function verify() {
    if (otp.some((item) => !item)) {
      setError("Lengkapi 6 digit kode OTP.");
      return;
    }
    setError("");
    setVerified(true);
  }

  return (
    <main className="min-h-screen bg-canvas text-navy">
      <header className="h-16 border-b border-line/70 bg-white">
        <div className="mx-auto flex h-full w-[calc(100%-40px)] max-w-[1280px] items-center justify-between min-[621px]:w-[calc(100%-64px)]">
          <Link
            href="/register"
            aria-label="Kembali ke registrasi"
            className="grid size-10 place-items-center rounded-full hover:bg-canvas"
          >
            <ArrowLeft size={20} aria-hidden="true" />
          </Link>
          <AuthLogo />
          <div className="w-10" />
        </div>
      </header>

      <section className="mx-auto flex min-h-[calc(100vh-64px)] w-[calc(100%-40px)] max-w-[520px] items-center py-8 min-[621px]:w-[calc(100%-64px)]">
        <div className="w-full rounded-[18px] border border-line bg-white p-6 text-center shadow-[0_12px_36px_rgb(0_10_36_/_6%)] min-[621px]:p-8">
          <span className="mx-auto grid size-12 place-items-center rounded-full bg-[#edf3ff] text-electric">
            {verified ? (
              <BadgeCheck size={22} aria-hidden="true" />
            ) : (
              <Clock3 size={22} aria-hidden="true" />
            )}
          </span>
          <h1 className="mt-5 text-[28px] font-bold tracking-[-.04em]">
            {verified ? "Kode terverifikasi" : "Masukkan kode OTP"}
          </h1>
          <p className="mx-auto mt-3 max-w-[390px] text-[12px] leading-[1.7] text-muted">
            {verified
              ? "Pratinjau frontend selesai. Tidak ada proses verifikasi nyata."
              : "Masukkan enam angka apa pun sebagai simulasi. Tidak ada OTP yang dikirim."}
          </p>

          {!verified && (
            <>
              <div className="mt-6 grid grid-cols-6 gap-2">
                {otp.map((digit, index) => (
                  <input
                    key={index}
                    data-otp-index={index}
                    value={digit}
                    onChange={(event) => updateOtp(index, event.target.value)}
                    inputMode="numeric"
                    aria-label={`Digit OTP ${index + 1}`}
                    className="h-12 min-w-0 rounded-[10px] border border-[#cfd5df] text-center text-lg font-semibold outline-none focus:border-electric focus:ring-2 focus:ring-electric/15"
                  />
                ))}
              </div>
              {error && (
                <p role="alert" className="mt-4 text-[11px] text-[#9d3127]">
                  {error}
                </p>
              )}
              <div className="mt-6">
                <AuthButton type="button" onClick={verify}>
                  Verifikasi akun
                </AuthButton>
              </div>
              <button
                type="button"
                disabled={countdown > 0}
                onClick={() => setCountdown(30)}
                className="mt-4 text-[12px] font-semibold text-electric disabled:text-muted"
              >
                {countdown > 0
                  ? `Kirim ulang dalam 00:${countdown.toString().padStart(2, "0")}`
                  : "Kirim ulang kode"}
              </button>
            </>
          )}

          {verified && (
            <Link
              href="/login"
              className="mt-7 inline-flex h-12 items-center justify-center rounded-[12px] bg-navy px-5 text-[13px] font-semibold text-white"
            >
              Ke halaman login
            </Link>
          )}
        </div>
      </section>
    </main>
  );
}
