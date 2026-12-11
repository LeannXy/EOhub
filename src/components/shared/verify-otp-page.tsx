"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, BadgeCheck, Clock3 } from "lucide-react";
import { useEffect, useState } from "react";
import { AuthButton, AuthLogo } from "../ui/auth-controls";

export default function VerifyOtpPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const challengeId = searchParams.get("challenge") ?? "";
  const emailMasked = searchParams.get("email") ?? "";
  const next = searchParams.get("next");
  const deliveryFailed = searchParams.get("delivery") === "failed";
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [countdown, setCountdown] = useState(30);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [verified, setVerified] = useState(false);

  useEffect(() => {
    if (!challengeId || countdown === 0) return;
    const timer = window.setTimeout(
      () => setCountdown((current) => current - 1),
      1000,
    );
    return () => window.clearTimeout(timer);
  }, [challengeId, countdown]);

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

  async function verify() {
    if (!challengeId) {
      setError("Sesi verifikasi tidak ditemukan. Silakan mulai kembali dari login atau registrasi.");
      return;
    }
    if (otp.some((item) => !item)) {
      setError("Lengkapi 6 digit kode OTP.");
      return;
    }
    setError("");
    setMessage("");
    setLoading(true);
    try {
      const response = await fetch("/api/auth/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ challengeId, code: otp.join("") }),
      });
      const result = await response.json();
      if (!response.ok || !result.ok) {
        setError(result.error ?? "Verifikasi OTP gagal.");
        return;
      }

      setVerified(true);
      const safeNext = next?.startsWith("/") && !next.startsWith("//") ? next : result.redirectTo;
      router.replace(safeNext);
      router.refresh();
    } catch {
      setError("Gagal terhubung ke server.");
    } finally {
      setLoading(false);
    }
  }

  async function resend() {
    if (!challengeId || countdown > 0 || resending) return;
    setError("");
    setMessage("");
    setResending(true);
    try {
      const response = await fetch("/api/auth/otp/resend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ challengeId }),
      });
      const result = await response.json();
      if (!response.ok || !result.ok) {
        setError(result.error ?? "Kode OTP belum dapat dikirim ulang.");
        if (typeof result.retryAfterSeconds === "number") {
          setCountdown(Math.max(1, result.retryAfterSeconds));
        }
        return;
      }
      setOtp(["", "", "", "", "", ""]);
      setCountdown(30);
      setMessage("Kode OTP baru telah dikirim ke email Anda.");
    } catch {
      setError("Gagal terhubung ke server.");
    } finally {
      setResending(false);
    }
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
              ? "Kode berhasil diverifikasi. Anda akan dialihkan sebentar lagi."
              : emailMasked
                ? `Masukkan kode 6 digit yang dikirim ke ${emailMasked}. Kode berlaku selama 5 menit.`
                : "Masukkan kode 6 digit yang dikirim ke email Anda. Kode berlaku selama 5 menit."}
          </p>
          {deliveryFailed && !verified && (
            <p role="status" className="mt-3 text-[11px] text-[#855600]">
              Email belum terkirim. Coba kirim ulang setelah penghitung waktu selesai.
            </p>
          )}

          {!verified && (
            <>
              <div className="mt-6 grid grid-cols-6 gap-2">
                {otp.map((digit, index) => (
                  <input
                    key={index}
                    data-otp-index={index}
                    type="text"
                    maxLength={1}
                    value={digit}
                    onChange={(event) => updateOtp(index, event.target.value)}
                    inputMode="numeric"
                    autoComplete={index === 0 ? "one-time-code" : "off"}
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
              {message && (
                <p role="status" className="mt-4 text-[11px] text-[#356744]">
                  {message}
                </p>
              )}
              <div className="mt-6">
                <AuthButton type="button" onClick={verify} disabled={loading || !challengeId}>
                  {loading ? "Memverifikasi..." : "Verifikasi kode"}
                </AuthButton>
              </div>
              <button
                type="button"
                disabled={!challengeId || countdown > 0 || resending}
                onClick={resend}
                className="mt-4 text-[12px] font-semibold text-electric disabled:text-muted"
              >
                {resending
                  ? "Mengirim kode..."
                  : countdown > 0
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
