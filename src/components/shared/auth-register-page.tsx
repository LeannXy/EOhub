"use client";

import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Building2,
  CheckCircle2,
  Clock3,
  FileUp,
  UserRound,
  XCircle,
} from "lucide-react";
import { FormEvent, useEffect, useState } from "react";
import {
  AuthButton,
  AuthField,
  AuthInput,
  AuthLogo,
  PasswordInput,
} from "../ui/auth-controls";
import AuthConsentDialog from "./auth-consent-dialog";

type AccountRole = "User" | "Vendor" | "Partner";
type RegistrationStage = "form" | "otp" | "status";
type VerificationStatus = "pending" | "accepted" | "rejected";

const roles: {
  name: AccountRole;
  description: string;
  Icon: typeof UserRound;
}[] = [
  {
    name: "User",
    description: "Cari dan kelola kebutuhan acara",
    Icon: UserRound,
  },
  {
    name: "Vendor",
    description: "Tawarkan layanan dan produk acara",
    Icon: Building2,
  },
  {
    name: "Partner",
    description: "Kolaborasi dalam ekosistem EOHub",
    Icon: BadgeCheck,
  },
];

export default function RegisterPage({
  initialRole,
}: {
  initialRole?: AccountRole;
} = {}) {
  const [role, setRole] = useState<AccountRole>(initialRole ?? "User");
  const [stage, setStage] = useState<RegistrationStage>("form");
  const [status, setStatus] = useState<VerificationStatus>("pending");
  const [fullName, setFullName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [category, setCategory] = useState("");
  const [address, setAddress] = useState("");
  const [description, setDescription] = useState("");
  const [portfolio, setPortfolio] = useState("");
  const [consented, setConsented] = useState(false);
  const [consentOpen, setConsentOpen] = useState(false);
  const [error, setError] = useState("");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [countdown, setCountdown] = useState(30);

  useEffect(() => {
    if (stage !== "otp" || countdown === 0) return;
    const timer = window.setTimeout(
      () => setCountdown((current) => current - 1),
      1000,
    );
    return () => window.clearTimeout(timer);
  }, [stage, countdown]);

  function changeRole(nextRole: AccountRole) {
    setRole(nextRole);
    setStage("form");
    setError("");
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!consented) {
      setConsentOpen(true);
      setError("");
      return;
    }
    if (!fullName.trim()) {
      setError("Nama lengkap penanggung jawab wajib diisi.");
      return;
    }
    if (isBusinessRole && !businessName.trim()) {
      setError("Nama bisnis atau organisasi wajib diisi.");
      return;
    }
    if (!email.includes("@") || !email.includes(".")) {
      setError("Masukkan alamat email yang valid.");
      return;
    }
    if (!/^(\+62|62|0)8[0-9]{8,12}$/.test(phone.replace(/[\s-]/g, ""))) {
      setError("Masukkan nomor WhatsApp yang valid.");
      return;
    }
    if (password.length < 8) {
      setError("Password minimal terdiri dari 8 karakter.");
      return;
    }
    if (password !== confirmation) {
      setError("Konfirmasi password belum sesuai.");
      return;
    }
    if (isBusinessRole && (!category || !address.trim() || !description.trim())) {
      setError("Lengkapi kategori, alamat, dan deskripsi layanan.");
      return;
    }
    if (role === "User") {
      setStatus("accepted");
      setStage("status");
    } else {
      setCountdown(30);
      setStage("otp");
    }
  }

  function updateOtp(index: number, value: string) {
    const digit = value.replace(/\D/g, "").slice(-1);
    setOtp((current) =>
      current.map((item, itemIndex) => (itemIndex === index ? digit : item)),
    );
    if (digit && index < 5) {
      const next = document.querySelector<HTMLInputElement>(
        `[data-otp-index="${index + 1}"]`,
      );
      next?.focus();
    }
  }

  function verifyOtp() {
    if (otp.some((item) => !item)) {
      setError("Lengkapi 6 digit kode OTP untuk melanjutkan.");
      return;
    }
    setError("");
    setStatus("pending");
    setStage("status");
  }

  const isBusinessRole = role === "Vendor" || role === "Partner";

  return (
    <main className="auth-page min-h-screen bg-canvas font-eohub text-navy">
      <header className="border-b border-line/70 bg-white/95">
        <div className="mx-auto flex h-16 w-[calc(100%-40px)] max-w-[1280px] items-center justify-between min-[621px]:w-[calc(100%-64px)]">
          {stage === "form" ? (
            <Link
              href="/login"
              className="grid size-10 place-items-center rounded-full text-navy transition hover:bg-canvas"
              aria-label="Kembali ke login"
            >
              <ArrowLeft size={20} aria-hidden="true" />
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => setStage("form")}
              className="grid size-10 place-items-center rounded-full text-navy transition hover:bg-canvas"
              aria-label="Kembali ke formulir registrasi"
            >
              <ArrowLeft size={20} aria-hidden="true" />
            </button>
          )}
          <AuthLogo />
          <div className="w-10" />
        </div>
      </header>

      {stage === "form" && (
        <section className="mx-auto w-[calc(100%-40px)] max-w-[920px] py-5 min-[621px]:w-[calc(100%-64px)] min-[621px]:py-7">
          <div className="mx-auto mb-4 max-w-[650px] text-center">
            <h1 className="text-[28px] font-bold leading-[1.12] tracking-[-.04em] min-[621px]:text-[34px]">
              Buat Akun
            </h1>
            <p className="mt-1 text-[12px] leading-[1.5] text-muted">
              Pilih jenis akun yang sesuai dengan kebutuhan Anda.
            </p>
          </div>

          {!initialRole && (
            <fieldset className="mb-4">
              <legend className="mb-2 text-[11px] font-semibold text-navy">
                Jenis akun
              </legend>
              <div className="grid grid-cols-3 gap-2">
              {roles.map(({ name, description, Icon }) => (
                <button
                  type="button"
                  key={name}
                  aria-pressed={role === name}
                  onClick={() => changeRole(name)}
                  className={`flex min-h-[66px] items-center gap-2 rounded-[12px] border p-2.5 text-left transition max-[620px]:flex-col max-[620px]:justify-center max-[620px]:text-center ${
                    role === name
                      ? "border-electric bg-[#edf3ff] shadow-[0_8px_20px_rgb(0_81_213_/_8%)]"
                      : "border-line bg-white hover:border-[#abb4c2]"
                  }`}
                >
                  <span
                    className={`grid size-8 shrink-0 place-items-center rounded-[9px] ${
                      role === name
                        ? "bg-electric text-white"
                        : "bg-canvas text-navy"
                    }`}
                  >
                    <Icon size={17} aria-hidden="true" />
                  </span>
                  <span>
                    <span className="block text-[12px] font-semibold">{name}</span>
                    <span className="mt-0.5 hidden text-[10px] leading-[1.4] text-muted min-[621px]:block">
                      {description}
                    </span>
                  </span>
                </button>
              ))}
              </div>
            </fieldset>
          )}

          <form
            className="rounded-[16px] border border-line bg-white p-4 shadow-[0_12px_36px_rgb(0_10_36_/_5%)] min-[621px]:p-5"
            onSubmit={submit}
            noValidate
          >
            <div className="mb-4">
              <h2 className="text-[16px] font-semibold">
                Registrasi {role}
              </h2>
              <p className="mt-0.5 text-[11px] leading-relaxed text-muted">
                {role === "User"
                  ? "Untuk pelanggan yang ingin mencari dan mengelola kebutuhan acara."
                  : role === "Vendor"
                    ? "Untuk penyedia jasa yang menawarkan layanan melalui EOHub."
                    : "Untuk organisasi yang berkolaborasi dalam ekosistem EOHub."}
              </p>
            </div>

            <div className="grid gap-3 min-[621px]:grid-cols-2">
              <AuthField
                label={
                  isBusinessRole
                    ? "Nama lengkap penanggung jawab"
                    : "Nama lengkap"
                }
              >
                <AuthInput
                  value={fullName}
                  onChange={(event) => setFullName(event.target.value)}
                  placeholder="Masukkan nama lengkap"
                  autoComplete="name"
                  required
                />
              </AuthField>

              {isBusinessRole && (
                <AuthField
                  label={
                    role === "Vendor"
                      ? "Nama bisnis"
                      : "Nama bisnis/organisasi"
                  }
                >
                  <AuthInput
                    value={businessName}
                    onChange={(event) => setBusinessName(event.target.value)}
                    placeholder="Masukkan nama usaha"
                    required
                  />
                </AuthField>
              )}

              <AuthField label="Email">
                <AuthInput
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="nama@perusahaan.com"
                  autoComplete="email"
                  required
                />
              </AuthField>

              <AuthField label="Nomor WhatsApp">
                <AuthInput
                  type="tel"
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  placeholder="0812..."
                  autoComplete="tel"
                  required
                />
              </AuthField>

              <PasswordInput
                label="Password"
                value={password}
                onChange={setPassword}
                autoComplete="new-password"
                required
              />

              <PasswordInput
                label="Konfirmasi password"
                value={confirmation}
                onChange={setConfirmation}
                placeholder="Ulangi password"
                autoComplete="new-password"
                required
              />

              {isBusinessRole && (
                <>
                  <AuthField
                    label={
                      role === "Vendor"
                        ? "Kategori bisnis"
                        : "Jenis layanan/kemitraan"
                    }
                  >
                    <select
                      value={category}
                      onChange={(event) => setCategory(event.target.value)}
                      className="h-12 w-full rounded-[12px] border border-[#cfd5df] bg-white px-4 text-[13px] text-navy outline-none focus:border-electric focus:ring-2 focus:ring-electric/15"
                      required
                    >
                      <option value="">Pilih kategori</option>
                      {role === "Vendor" ? (
                        <>
                          <option>Venue</option>
                          <option>Katering</option>
                          <option>Dekorasi</option>
                          <option>Fotografi &amp; Video</option>
                          <option>Entertainment</option>
                          <option>Lainnya</option>
                        </>
                      ) : (
                        <>
                          <option>Teknologi</option>
                          <option>Logistik</option>
                          <option>Kreatif &amp; Branding</option>
                          <option>Jasa Profesional</option>
                          <option>Ekosistem Komunitas</option>
                          <option>Lainnya</option>
                        </>
                      )}
                    </select>
                  </AuthField>

                  <AuthField label="Alamat bisnis/organisasi">
                    <AuthInput
                      value={address}
                      onChange={(event) => setAddress(event.target.value)}
                      placeholder="Masukkan alamat lengkap"
                      required
                    />
                  </AuthField>

                  <div className="min-[621px]:col-span-2">
                    <AuthField label="Deskripsi layanan">
                      <textarea
                        value={description}
                        onChange={(event) => setDescription(event.target.value)}
                        placeholder="Ceritakan layanan, pengalaman, atau bidang kemitraan Anda"
                        className="min-h-24 w-full resize-y rounded-[12px] border border-[#cfd5df] bg-white px-4 py-3 text-[13px] text-navy outline-none focus:border-electric focus:ring-2 focus:ring-electric/15"
                        required
                      />
                    </AuthField>
                  </div>

                  <div className="min-[621px]:col-span-2">
                    <AuthField label="Portofolio pendukung">
                      <div className="relative">
                        <AuthInput
                          value={portfolio}
                          onChange={(event) => setPortfolio(event.target.value)}
                          placeholder="Link portofolio atau nama berkas pendukung"
                        />
                        <FileUp
                          size={18}
                          className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-muted"
                          aria-hidden="true"
                        />
                      </div>
                    </AuthField>
                  </div>
                </>
              )}
            </div>

            <label className="mt-4 flex items-start gap-2 text-[11px] leading-[1.55] text-muted">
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
                  Kebijakan Privasi & disclaimer pembayaran/keamanan
                </button>
                .
              </span>
            </label>

            {error && (
              <p
                role="alert"
                className="mt-4 rounded-[10px] bg-[#fff1ef] px-3 py-3 text-[11px] text-[#9d3127]"
              >
                {error}
              </p>
            )}

            <div className="mt-4 min-[621px]:ml-auto min-[621px]:w-[260px]">
              <AuthButton type="submit">
                Buat Akun
                <ArrowRight size={16} aria-hidden="true" />
              </AuthButton>
            </div>
            <p className="mt-5 text-center text-[12px] text-muted">
              Sudah punya akun?{" "}
              <Link
                href="/login"
                className="font-semibold text-electric hover:text-navy"
              >
                Masuk di sini
              </Link>
            </p>
          </form>
        </section>
      )}

      {stage === "otp" && (
        <section className="mx-auto flex min-h-[calc(100vh-73px)] w-[calc(100%-40px)] max-w-[520px] items-center py-10 min-[621px]:w-[calc(100%-64px)]">
          <div className="w-full rounded-[20px] border border-line bg-white p-6 text-center shadow-[0_12px_36px_rgb(0_10_36_/_6%)] min-[621px]:p-9">
            <span className="mx-auto grid size-12 place-items-center rounded-full bg-[#edf3ff] text-electric">
              <BadgeCheck size={22} aria-hidden="true" />
            </span>
            <p className="mt-5 text-[10px] font-bold uppercase tracking-[.14em] text-electric">
              Verifikasi akun
            </p>
            <h1 className="mt-2 text-[28px] font-bold tracking-[-.04em]">
              Masukkan kode OTP
            </h1>
            <p className="mx-auto mt-3 max-w-[390px] text-[12px] leading-[1.7] text-muted">
              Kode demonstrasi dapat menggunakan 6 angka apa pun. Tujuan
              simulasi: WhatsApp {phone || "0821..."}.
            </p>

            <div className="mt-7 grid grid-cols-6 gap-2">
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
              <AuthButton type="button" onClick={verifyOtp}>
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
            <p className="mt-4 text-[10px] leading-relaxed text-muted">
              Tidak ada email atau WhatsApp yang dikirim pada pratinjau ini.
            </p>
          </div>
        </section>
      )}

      {stage === "status" && (
        <section className="mx-auto flex min-h-[calc(100vh-73px)] w-[calc(100%-40px)] max-w-[620px] items-center py-10 min-[621px]:w-[calc(100%-64px)]">
          <div className="w-full rounded-[20px] border border-line bg-white p-6 text-center shadow-[0_12px_36px_rgb(0_10_36_/_6%)] min-[621px]:p-9">
            {status === "accepted" ? (
              <CheckCircle2
                className="mx-auto text-electric"
                size={42}
                aria-hidden="true"
              />
            ) : status === "rejected" ? (
              <XCircle
                className="mx-auto text-[#c44747]"
                size={42}
                aria-hidden="true"
              />
            ) : (
              <Clock3
                className="mx-auto text-gold"
                size={42}
                aria-hidden="true"
              />
            )}
            <p className="mt-5 text-[10px] font-bold uppercase tracking-[.14em] text-electric">
              Status registrasi
            </p>
            <h1 className="mt-2 text-[28px] font-bold tracking-[-.04em]">
              {status === "accepted"
                ? "Registrasi siap dilanjutkan"
                : status === "rejected"
                  ? "Verifikasi ditolak"
                  : "Menunggu verifikasi"}
            </h1>
            <p className="mx-auto mt-3 max-w-[460px] text-[12px] leading-[1.7] text-muted">
              {status === "accepted"
                ? "Pratinjau akun User selesai. Integrasi pembuatan akun belum dijalankan."
                : status === "rejected"
                  ? "Contoh status penolakan. Tidak ada dokumen yang diperiksa atau ditolak secara nyata."
                  : "Contoh status untuk registrasi Vendor/Partner. Tim EOHub belum menerima data melalui frontend ini."}
            </p>

            {role !== "User" && (
              <div className="mx-auto mt-6 grid max-w-[430px] grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setStatus("pending")}
                  className={`rounded-[10px] border px-2 py-3 text-[11px] font-semibold ${
                    status === "pending"
                      ? "border-gold bg-[#fff8e8] text-navy"
                      : "border-line text-muted"
                  }`}
                >
                  Menunggu
                </button>
                <button
                  type="button"
                  onClick={() => setStatus("accepted")}
                  className={`rounded-[10px] border px-2 py-3 text-[11px] font-semibold ${
                    status === "accepted"
                      ? "border-electric bg-[#edf3ff] text-navy"
                      : "border-line text-muted"
                  }`}
                >
                  Diterima
                </button>
                <button
                  type="button"
                  onClick={() => setStatus("rejected")}
                  className={`rounded-[10px] border px-2 py-3 text-[11px] font-semibold ${
                    status === "rejected"
                      ? "border-[#c44747] bg-[#fff1ef] text-navy"
                      : "border-line text-muted"
                  }`}
                >
                  Ditolak
                </button>
              </div>
            )}

            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link
                href="/login"
                className="inline-flex h-12 items-center justify-center rounded-[12px] bg-navy px-5 text-[13px] font-semibold text-white"
              >
                Ke halaman login
              </Link>
              <button
                type="button"
                onClick={() => setStage("form")}
                className="inline-flex h-12 items-center justify-center rounded-[12px] border border-line bg-white px-5 text-[13px] font-semibold text-navy"
              >
                Buat akun lain
              </button>
            </div>
          </div>
        </section>
      )}
      <AuthConsentDialog
        open={consentOpen}
        onClose={() => setConsentOpen(false)}
        onConfirm={() => {
          setConsented(true);
          setConsentOpen(false);
          setError("");
        }}
      />
    </main>
  );
}
