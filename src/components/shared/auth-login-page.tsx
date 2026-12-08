
"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, CheckCircle2, LockKeyhole, UserRound } from "lucide-react";
import { useState, type FormEvent } from "react";
import type { LoginPortal } from "@/types/auth";
import AuthBranding from "./auth-branding";
import AuthConsentDialog from "./auth-consent-dialog";
import {
  AuthButton,
  AuthField,
  AuthInput,
  AuthLogo,
  PasswordInput,
} from "../ui/auth-controls";

export type LoginRole = "User" | "Vendor" | "Partner";

const ROLE_TO_PORTAL: Record<LoginRole, LoginPortal> = {
  User: "user",
  Partner: "partner",
  Vendor: "vendor_admin",
};

export default function AuthLoginPage({
  initialRole = "User",
}: {
  initialRole?: LoginRole;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [role, setRole] = useState<LoginRole>(initialRole);
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{ identifier?: string; password?: string }>({});
  const [loading, setLoading] = useState(false);
  const [consentOpen, setConsentOpen] = useState(false);
  const [consented, setConsented] = useState(false);

  function clearFieldError(field: "identifier" | "password") {
    setFieldErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");

    const nextFieldErrors = {
      identifier: identifier.trim() ? undefined : "Email / Nomor WhatsApp wajib diisi.",
      password: password ? undefined : "Kata sandi wajib diisi.",
    };
    setFieldErrors(nextFieldErrors);
    if (nextFieldErrors.identifier || nextFieldErrors.password) return;

    if (!consented) {
      setConsentOpen(true);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identifier,
          password,
          portal: ROLE_TO_PORTAL[role],
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.ok) {
        setError(data.error ?? "Login gagal. Periksa kembali data Anda.");
        return;
      }

      const next = searchParams.get("next");
      router.replace(next?.startsWith("/") && !next.startsWith("//") ? next : data.redirectTo);
    } catch {
      setError("Gagal terhubung ke server.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page min-h-screen bg-white font-eohub text-navy lg:grid lg:grid-cols-2">

      {/* LEFT BRANDING */}
      <div className="relative hidden h-screen min-h-screen overflow-hidden lg:block">
        <AuthBranding />
      </div>

      {/* RIGHT LOGIN */}
      <section className="relative flex min-h-screen w-full items-center justify-center px-6 py-10 lg:h-screen lg:min-h-0 lg:px-12 lg:py-8">
        <div className="w-full max-w-[320px]">

          {/* Header */}
          <div className="mb-6">
            <div className="mb-7 lg:hidden">
              <AuthLogo />
            </div>

            <h1 className="mb-1 text-[24px] font-semibold leading-tight tracking-[-.03em] text-navy">
              Selamat Datang Kembali!
            </h1>

            <p className="text-[12px] leading-[1.6] text-[#4c4c4c]">
              Silakan masuk ke akun Anda untuk melanjutkan.
            </p>
          </div>

          {/* Login Form */}
          <form
            method="post"
            noValidate
            className="grid gap-[10px]"
            onSubmit={handleSubmit}
          >
            {/* Role Selection */}
            <fieldset>
              <legend className="mb-1.5 text-[11px] font-medium text-[#383838]">
                Masuk sebagai
              </legend>

              <div className="grid h-[39px] grid-cols-3 overflow-hidden rounded-[4px] border border-[#d4d4d4] bg-white">
                {(["User", "Vendor", "Partner"] as LoginRole[]).map((item) => (
                  <button
                    type="button"
                    key={item}
                    aria-pressed={role === item}
                    onClick={() => {
                      setRole(item);
                      setError("");
                      setMessage("");
                      setFieldErrors({});
                    }}
                    className={`h-full text-[11px] font-medium transition-colors ${
                      role === item
                        ? "bg-black text-white"
                        : "text-[#242424] hover:bg-[#f5f5f5]"
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </fieldset>

            {/* Identifier */}
            <AuthField
              label={
                <span className="inline-flex items-center gap-1.5">
                  <UserRound size={14} className="text-muted" aria-hidden="true" />
                  Email / Nomor WhatsApp
                </span>
              }
              htmlFor="login-identifier"
            >
              <AuthInput
                id="login-identifier"
                type="text"
                name="identifier"
                value={identifier}
                onChange={(event) => {
                  setIdentifier(event.target.value);
                  clearFieldError("identifier");
                }}
                placeholder="contoh@email.com atau 0812..."
                autoComplete="username"
                required
                aria-invalid={Boolean(fieldErrors.identifier)}
                aria-describedby={fieldErrors.identifier ? "login-identifier-error" : undefined}
                className={`!h-[39px] !rounded-[4px] !px-3 !text-[12px] focus:!ring-0 ${
                  fieldErrors.identifier
                    ? "!border-red-400 !bg-red-50/40 focus:!border-red-500 focus:!ring-red-200"
                    : "!border-[#d4d4d4] focus:!border-[#888]"
                }`}
              />
              {fieldErrors.identifier && (
                <p
                  id="login-identifier-error"
                  role="alert"
                  className="text-[11px] font-medium text-red-600"
                >
                  {fieldErrors.identifier}
                </p>
              )}
            </AuthField>

            {/* Password */}
            <PasswordInput
              label="Password"
              labelIcon={<LockKeyhole size={14} />}
              value={password}
              onChange={(value) => {
                setPassword(value);
                clearFieldError("password");
              }}
              placeholder="Masukkan password"
              required
              aria-invalid={Boolean(fieldErrors.password)}
              aria-describedby={fieldErrors.password ? "login-password-error" : undefined}
              className={`!h-[39px] !rounded-[4px] !px-3 !text-[12px] focus:!ring-0 ${
                fieldErrors.password
                  ? "!border-red-400 !bg-red-50/40 focus:!border-red-500 focus:!ring-red-200"
                  : "!border-[#d4d4d4] focus:!border-[#888]"
              }`}
            />
            {fieldErrors.password && (
              <p
                id="login-password-error"
                role="alert"
                className="text-[11px] font-medium text-red-600"
              >
                {fieldErrors.password}
              </p>
            )}

            {/* Forgot Password */}
            <div className="-mt-2 flex justify-end">
              <button
                type="button"
                className="text-[10px] font-medium text-electric hover:underline"
                onClick={() => {
                  setError("");
                  setMessage(
                    "Fitur reset kata sandi akan segera tersedia. Hubungi dukungan EOHub jika membutuhkan bantuan.",
                  );
                }}
              >
                Lupa password?
              </button>
            </div>

            {/* Remember Me */}
            <div className="flex items-center">
              <label className="flex cursor-pointer items-center gap-1.5 text-[10px] text-[#4c4c4c]">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(event) => setRemember(event.target.checked)}
                  className="size-3 accent-electric"
                />
                Ingat saya
              </label>
            </div>

            {/* Privacy Consent */}
            <label className="flex items-start gap-1.5 text-[10px] leading-[1.5] text-[#4c4c4c]">
              <input
                type="checkbox"
                checked={consented}
                readOnly
                onClick={() => setConsentOpen(true)}
                className="mt-0.5 size-3 shrink-0 accent-electric"
              />

              <span>
                Saya telah membaca{" "}
                <button
                  type="button"
                  onClick={() => setConsentOpen(true)}
                  className="font-medium text-electric"
                >
                  Kebijakan Privasi & Pembayaran
                </button>
                .
              </span>
            </label>

            {/* Error Message */}
            {error && (
              <p
                role="alert"
                className="flex items-start gap-2 rounded-[8px] border border-red-200 bg-red-50 px-3 py-2.5 text-[11px] leading-relaxed text-red-700"
              >
                <AlertCircle
                  size={15}
                  className="mt-0.5 shrink-0 text-red-600"
                  aria-hidden="true"
                />
                {error}
              </p>
            )}

            {/* Status Message */}
            {message && (
              <p
                role="status"
                className="flex items-start gap-2 rounded-[8px] bg-[#edf2ff] px-3 py-2.5 text-[11px] leading-relaxed text-navy"
              >
                <CheckCircle2
                  size={15}
                  className="mt-0.5 shrink-0 text-electric"
                  aria-hidden="true"
                />
                {message}
              </p>
            )}

            {/* Submit */}
            <AuthButton
              type="submit"
              disabled={loading}
              className="!h-[39px] !rounded-[4px] !bg-[#0754d6] !px-4 !text-[11px] !font-medium hover:!bg-[#0648b9]"
            >
              {loading ? "Memproses..." : "Masuk"}
            </AuthButton>
          </form>

          {/* Register Link */}
          <p className="mt-5 text-center text-[10px] text-[#777]">
            Belum punya akun?{" "}
            <Link
              href="/register"
              className="font-medium text-electric hover:underline"
            >
              Daftar sekarang
            </Link>
          </p>
        </div>
      </section>

      {/* Consent Dialog */}
      <AuthConsentDialog
        open={consentOpen}
        onClose={() => setConsentOpen(false)}
        onConfirm={() => {
          setConsented(true);
          setConsentOpen(false);
        }}
      />
    </main>
  );
}
