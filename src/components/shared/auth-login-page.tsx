"use client";

import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { FormEvent, useState } from "react";
import AuthBranding from "./auth-branding";
import {
  AuthButton,
  AuthField,
  AuthInput,
  AuthLogo,
  PasswordInput,
} from "../ui/auth-controls";
import AuthConsentDialog from "./auth-consent-dialog";

type LoginRole = "User" | "Vendor" | "Partner";

export default function LoginPage() {
  const [role, setRole] = useState<LoginRole>("User");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [message, setMessage] = useState("");
  const [consentOpen, setConsentOpen] = useState(false);
  const [consented, setConsented] = useState(false);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!consented) {
      setConsentOpen(true);
      return;
    }
    setMessage(
      `Pratinjau login ${role} selesai. Ini hanya tampilan frontend dan belum melakukan autentikasi.`,
    );
  }

  return (
    <main className="auth-page min-h-screen bg-canvas font-eohub text-navy lg:flex">
      <AuthBranding />
      <section className="relative flex min-h-screen w-full items-center justify-center px-5 py-10 lg:w-1/2 lg:px-12 xl:px-20">
        <div className="w-full max-w-[440px]">
          <div className="mb-5 lg:mb-6">
            <div className="mb-5 lg:hidden">
              <AuthLogo />
            </div>
            <div className="hidden lg:block">
              <AuthLogo />
            </div>
            <h1 className="mt-5 text-[30px] font-bold leading-[1.12] tracking-[-.04em] lg:text-[36px]">
              Selamat Datang Kembali
            </h1>
            <p className="mt-2 text-sm leading-[1.55] text-muted">
              Silakan masuk ke akun Anda untuk melanjutkan.
            </p>
          </div>

          <form className="grid gap-4" onSubmit={submit}>
            <fieldset>
              <legend className="mb-2 text-[12px] font-semibold text-navy">
                Masuk sebagai
              </legend>
              <div className="grid grid-cols-3 rounded-[12px] border border-[#dfe3e9] bg-white p-1">
                {(["User", "Vendor", "Partner"] as LoginRole[]).map((item) => (
                  <button
                    type="button"
                    key={item}
                    aria-pressed={role === item}
                    onClick={() => {
                      setRole(item);
                      setMessage("");
                    }}
                    className={`min-h-10 rounded-[9px] text-[12px] font-semibold transition ${
                      role === item
                        ? "bg-navy text-white"
                        : "text-muted hover:bg-canvas"
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </fieldset>

            <AuthField label="Email / Nomor WhatsApp">
              <AuthInput
                type="text"
                name="identifier"
                value={identifier}
                onChange={(event) => setIdentifier(event.target.value)}
                placeholder="contoh@email.com atau 0812..."
                autoComplete="username"
                required
              />
            </AuthField>

            <PasswordInput
              label="Password"
              value={password}
              onChange={setPassword}
              placeholder="Masukkan password"
              required
            />

            <div className="flex items-center justify-between gap-4">
              <label className="flex cursor-pointer items-center gap-2 text-[12px] text-muted">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(event) => setRemember(event.target.checked)}
                  className="size-4 accent-electric"
                />
                Ingat Saya
              </label>
              <button
                type="button"
                className="text-[12px] font-semibold text-electric hover:text-navy"
                onClick={() =>
                  setMessage(
                    "Pratinjau lupa password: integrasi pengiriman tautan belum tersedia.",
                  )
                }
              >
                Lupa Password?
              </button>
            </div>

            <label className="flex items-start gap-2 text-[11px] leading-[1.55] text-muted">
              <input
                type="checkbox"
                checked={consented}
                readOnly
                onClick={() => setConsentOpen(true)}
                className="mt-0.5 size-4 shrink-0 accent-electric"
              />
              <span>
                Saya telah membaca{" "}
                <button
                  type="button"
                  onClick={() => setConsentOpen(true)}
                  className="font-semibold text-electric"
                >
                  Kebijakan Privasi & disclaimer keamanan/pembayaran
                </button>
                .
              </span>
            </label>

            {message && (
              <p
                role="status"
                className="flex items-start gap-2 rounded-[10px] bg-[#edf2ff] px-3 py-3 text-[11px] leading-relaxed text-navy"
              >
                <CheckCircle2
                  size={16}
                  className="mt-0.5 shrink-0 text-electric"
                  aria-hidden="true"
                />
                {message}
              </p>
            )}

            <AuthButton type="submit">
              Masuk
              <ArrowRight size={16} aria-hidden="true" />
            </AuthButton>
          </form>

          <p className="mt-7 text-center text-[12px] text-muted">
            Belum punya akun?{" "}
            <Link
              href="/register"
              className="font-semibold text-electric hover:text-navy"
            >
              Daftar Sekarang
            </Link>
          </p>
        </div>
      </section>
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
