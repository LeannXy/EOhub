"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  Building2,
  CheckCircle2,
  LockKeyhole,
  Mail,
  Store,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import type { LoginPortal } from "@/types/auth";
import { buildOtpVerificationUrl } from "@/lib/auth/otp-navigation";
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

const roleOptions: {
  role: LoginRole;
  label: string;
  Icon: LucideIcon;
}[] = [
  { role: "User", label: "Pengguna", Icon: UserRound },
  { role: "Partner", label: "Partner", Icon: Building2 },
  { role: "Vendor", label: "Vendor", Icon: Store },
];

export default function AuthLoginPage({
  initialRole = "User",
}: {
  initialRole?: LoginRole;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const loginSectionRef = useRef<HTMLElement>(null);
  const [role, setRole] = useState<LoginRole>(initialRole);
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{
    identifier?: string;
    password?: string;
  }>({});
  const [loading, setLoading] = useState(false);
  const [consentOpen, setConsentOpen] = useState(false);
  const [consented, setConsented] = useState(false);

  useEffect(() => {
    loginSectionRef.current?.scrollTo({ top: 0 });
  }, []);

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
      identifier: identifier.trim()
        ? undefined
        : "Email / Nomor WhatsApp wajib diisi.",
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

      if (typeof data.challengeId === "string") {
        router.push(
          buildOtpVerificationUrl(
            data.challengeId,
            typeof data.emailMasked === "string" ? data.emailMasked : "",
            searchParams.get("next"),
            !data.ok,
          ),
        );
        return;
      }

      if (!res.ok || !data.ok) {
        setError(data.error ?? "Login gagal. Periksa kembali data Anda.");
        return;
      }

      const next = searchParams.get("next");
      router.replace(
        next?.startsWith("/") && !next.startsWith("//")
          ? next
          : data.redirectTo,
      );
    } catch {
      setError("Gagal terhubung ke server.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page login-page min-h-screen overflow-x-hidden bg-white font-eohub text-navy md:h-screen md:overflow-hidden">
      <div className="flex min-h-screen w-full flex-col bg-white md:h-full md:min-h-0 md:flex-row md:overflow-hidden">
        <div className="relative block h-[168px] w-full shrink-0 md:h-full md:w-1/2">
          <AuthBranding className="login-branding" />
        </div>

        <section
          ref={loginSectionRef}
          className="flex min-h-[calc(100dvh-168px)] w-full flex-1 items-start justify-center overflow-y-auto rounded-t-[12px] bg-white px-[11px] py-6 md:h-screen md:min-h-0 md:w-1/2 md:flex-none md:items-start md:rounded-none md:px-12 md:py-6"
        >
          <div className="w-full max-w-[520px]">
            <div className="hidden">
              <AuthLogo />
            </div>

            <header className="mb-5 mt-0 md:mt-8">
              <h1 className="text-[18px] font-bold leading-[1.2] tracking-[-.02em] text-navy md:text-[24px]">
                Selamat Datang Kembali
              </h1>
              <p className="mt-2 text-[12px] leading-[1.5] text-[#45464d] md:text-[14px]">
                Silakan pilih peran dan masuk ke akun Anda.
              </p>
            </header>

            <form method="post" noValidate onSubmit={handleSubmit}>
              <fieldset>
                <legend className="mb-2 text-[12px] font-semibold text-navy">
                  Masuk sebagai
                </legend>
                <div className="grid grid-cols-3 gap-2">
                  {roleOptions.map(({ role: item, label, Icon }) => {
                    const active = role === item;
                    return (
                      <button
                        type="button"
                        key={item}
                        aria-pressed={active}
                        onClick={() => {
                          setRole(item);
                          setError("");
                          setMessage("");
                          setFieldErrors({});
                        }}
                        className={`flex min-h-[68px] flex-col items-center justify-center gap-1 rounded-[8px] border p-2.5 text-[12px] font-semibold transition ${
                          active
                            ? "border-electric bg-electric/10 text-electric ring-1 ring-electric"
                            : "border-[#c5c6ce] bg-[#f2f4f6] text-navy hover:border-electric"
                        }`}
                      >
                        <Icon
                          size={24}
                          strokeWidth={1.8}
                          aria-hidden="true"
                          className={
                            active ? "text-electric" : "text-[#45464d]"
                          }
                        />
                        {label}
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              <div className="mt-5 grid gap-3">
                <AuthField
                  label={
                    <span className="text-[12px] font-semibold text-navy">
                      Email / WhatsApp
                    </span>
                  }
                  htmlFor="login-identifier"
                >
                  <div className="relative">
                    <Mail
                      size={16}
                      aria-hidden="true"
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
                    />
                    <AuthInput
                      id="login-identifier"
                      type="text"
                      name="identifier"
                      value={identifier}
                      onChange={(event) => {
                        setIdentifier(event.target.value);
                        clearFieldError("identifier");
                      }}
                      placeholder="Masukkan email atau nomor WA"
                      autoComplete="username"
                      required
                      aria-invalid={Boolean(fieldErrors.identifier)}
                      aria-describedby={
                        fieldErrors.identifier
                          ? "login-identifier-error"
                          : undefined
                      }
                      className={`!h-10 !rounded-[9px] !border !border-[#d2d7df] !bg-[#f7f8fa] !pl-10 !pr-3 !text-[12px] focus:!bg-white focus:!ring-2 focus:!ring-electric/20 md:!h-11 md:!pl-10 md:!pr-4 md:!text-[14px] ${
                        fieldErrors.identifier
                          ? "!bg-red-50 focus:!ring-red-200"
                          : ""
                      }`}
                    />
                  </div>
                  {fieldErrors.identifier && (
                    <p
                      id="login-identifier-error"
                      role="alert"
                      className="text-[12px] font-medium text-red-600"
                    >
                      {fieldErrors.identifier}
                    </p>
                  )}
                </AuthField>

                <PasswordInput
                  label="Password"
                  leadingIcon={<LockKeyhole size={16} aria-hidden="true" />}
                  labelHint={
                    <button
                      type="button"
                      className="text-[12px] font-medium text-electric hover:underline"
                      onClick={() => {
                        setError("");
                        setMessage(
                          "Fitur reset kata sandi akan segera tersedia. Hubungi dukungan EOHub jika membutuhkan bantuan.",
                        );
                      }}
                    >
                      Lupa Password?
                    </button>
                  }
                  value={password}
                  onChange={(value) => {
                    setPassword(value);
                    clearFieldError("password");
                  }}
                  placeholder="Masukkan password"
                  required
                  aria-invalid={Boolean(fieldErrors.password)}
                  aria-describedby={
                    fieldErrors.password ? "login-password-error" : undefined
                  }
                  className={`!h-10 !rounded-[9px] !border !border-[#d2d7df] !bg-[#f7f8fa] !pl-12 !pr-12 !text-[12px] focus:!bg-white focus:!ring-2 focus:!ring-electric/20 md:!h-11 md:!pl-12 md:!pr-12 md:!text-[14px] ${
                    fieldErrors.password
                      ? "!bg-red-50 focus:!ring-red-200"
                      : ""
                  }`}
                />
                {fieldErrors.password && (
                  <p
                    id="login-password-error"
                    role="alert"
                    className="-mt-4 text-[12px] font-medium text-red-600"
                  >
                    {fieldErrors.password}
                  </p>
                )}

                <label className="flex cursor-pointer items-center gap-2 text-[11px] text-[#45464d]">
                  <input
                    type="checkbox"
                    checked={remember}
                    onChange={(event) => setRemember(event.target.checked)}
                    className="size-4 rounded border-[#c5c6ce] accent-electric"
                  />
                  Ingat Saya
                </label>

                <label className="flex items-start gap-2 text-[11px] leading-[1.5] text-[#45464d]">
                  <input
                    type="checkbox"
                    checked={consented}
                    readOnly
                    onClick={() => setConsentOpen(true)}
                    className="mt-0.5 size-4 shrink-0 rounded border-[#c5c6ce] accent-electric"
                  />
                  <span>
                    Saya telah membaca{" "}
                    <button
                      type="button"
                      onClick={() => setConsentOpen(true)}
                      className="font-semibold text-electric"
                    >
                      Kebijakan Privasi & Pembayaran
                    </button>
                    .
                  </span>
                </label>

                {error && (
                  <p
                    role="alert"
                    className="flex items-start gap-2 rounded-[8px] border border-red-200 bg-red-50 px-4 py-3 text-[12px] leading-relaxed text-red-700"
                  >
                    <AlertCircle
                      size={16}
                      className="mt-0.5 shrink-0 text-red-600"
                      aria-hidden="true"
                    />
                    {error}
                  </p>
                )}

                {message && (
                  <p
                    role="status"
                    className="flex items-start gap-2 rounded-[8px] bg-[#edf2ff] px-4 py-3 text-[12px] leading-relaxed text-navy"
                  >
                    <CheckCircle2
                      size={16}
                      className="mt-0.5 shrink-0 text-electric"
                      aria-hidden="true"
                    />
                    {message}
                  </p>
                )}

                <AuthButton
                  type="submit"
                  disabled={loading}
                  className="!h-10 !rounded-[8px] !bg-[#000a24] !px-5 !text-[12px] !font-semibold hover:!bg-[#14213d] md:!h-11 md:!text-[13px]"
                >
                  {loading ? "Memproses..." : "Masuk"}
                  <ArrowRight size={14} aria-hidden="true" />
                </AuthButton>

                <div className="flex items-center gap-4">
                  <span className="h-px flex-1 bg-[#c5c6ce]" />
                  <span className="text-[12px] text-[#45464d]">ATAU</span>
                  <span className="h-px flex-1 bg-[#c5c6ce]" />
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setMessage("Login dengan Google belum tersedia.")
                  }
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-[8px] border border-[#c5c6ce] bg-white px-5 text-[13px] font-semibold text-navy transition hover:bg-[#f2f4f6]"
                >
                  <svg
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                    className="size-5"
                  >
                    <path
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      fill="#4285F4"
                    />
                    <path
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      fill="#34A853"
                    />
                    <path
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                      fill="#FBBC05"
                    />
                    <path
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                      fill="#EA4335"
                    />
                  </svg>
                  Masuk dengan Google
                </button>
              </div>
            </form>

            <p className="mt-4 text-center text-[11px] text-[#45464d]">
              Belum punya akun?{" "}
              <Link
                href="/register"
                className="font-semibold text-electric hover:underline"
              >
                Daftar
              </Link>
            </p>
          </div>
        </section>
      </div>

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
