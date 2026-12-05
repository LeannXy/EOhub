<<<<<<< HEAD
'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useState, type FormEvent } from 'react';
import { AuthShell, type TimelineStepItem } from '@/components/auth/AuthShell';
import {
  DOCUMENT_TYPES,
  LEGAL_TYPES,
  REGISTERABLE_ROLES,
  type DocumentType,
  type LegalType,
  type RegisterableRole,
} from '@/types/auth';

interface RoleRegisterConfig {
  role: RegisterableRole;
  label: string;
  badge: string;
  headingLead: string;
  subtitle: string;
  infoTitle: string;
  infoSteps: readonly TimelineStepItem[];
  requiresBusiness: boolean;
}

const PARTNER_VENDOR_STEPS: readonly TimelineStepItem[] = [
  {
    title: 'Submission Review',
    description: 'Tim EOHub meninjau kelengkapan identitas bisnis dan dokumen Anda.',
  },
  {
    title: 'Quality Audit',
    description: 'Verifikasi standar layanan, legalitas usaha, dan rekam jejak.',
  },
  {
    title: 'Onboarding',
    description: 'Akun aktif dan siap menerima pemesanan serta kolaborasi di EOHub.',
  },
];

const USER_STEPS: readonly TimelineStepItem[] = [
  {
    title: 'Registrasi Cepat',
    description: 'Lengkapi username, email, nomor aktif, dan kata sandi.',
  },
  {
    title: 'Akses Terintegrasi',
    description: 'Login menggunakan email atau nomor telepon kapan saja.',
  },
  {
    title: 'Kelola Acara',
    description: 'Temukan vendor terbaik dan atur seluruh kebutuhan acara Anda.',
  },
];

const REGISTER_ROLES: RoleRegisterConfig[] = [
  {
    role: 'USER',
    label: 'User',
    badge: 'Registrasi User',
    headingLead: 'Mulai Acara Bersama',
    subtitle: 'Buat akun pengguna untuk merencanakan acara, mengelola tamu, dan memesan vendor.',
    infoTitle: 'Keuntungan Akun User',
    infoSteps: USER_STEPS,
    requiresBusiness: false,
  },
  {
    role: 'PARTNER',
    label: 'Partner',
    badge: 'Registrasi Partner',
    headingLead: 'Tumbuh Bersama',
    subtitle: 'Daftar sebagai partner EOHub dan perluas kolaborasi event dengan mitra terpercaya.',
    infoTitle: 'Proses Verifikasi',
    infoSteps: PARTNER_VENDOR_STEPS,
    requiresBusiness: true,
  },
  {
    role: 'VENDOR',
    label: 'Vendor',
    badge: 'Registrasi Vendor',
    headingLead: 'Tumbuh Bersama',
    subtitle:
      'Daftar sebagai mitra vendor dan jangkau lebih banyak klien korporat dan personal melalui sistem EOHub.',
    infoTitle: 'Proses Verifikasi',
    infoSteps: PARTNER_VENDOR_STEPS,
    requiresBusiness: true,
  },
];

const BUSINESS_STEP_LABELS = ['Identitas Bisnis', 'Legalitas', 'Dokumen'] as const;

const INPUT_CLASS =
  'w-full rounded-xl border border-slate-200/80 bg-slate-100/80 px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-blue-500 focus:bg-white focus:outline-none';

function BusinessRegisterForm({ role }: { role: 'PARTNER' | 'VENDOR' }) {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2 | 3>(1);

  // Step 1: Identitas Bisnis + Kontak Akun
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [businessCategory, setBusinessCategory] = useState('');
  const [businessAddress, setBusinessAddress] = useState('');
  const [description, setDescription] = useState('');

  // Step 2: Legalitas
  const [legalType, setLegalType] = useState<LegalType>('PERORANGAN');
  const [nibNumber, setNibNumber] = useState('');
  const [npwpNumber, setNpwpNumber] = useState('');

  // Step 3: Dokumen + Kata Sandi
  const [documentType, setDocumentType] = useState<DocumentType>('NIB');
  const [fileName, setFileName] = useState('');
  const [fileUrl, setFileUrl] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function handleNextStep() {
    setError(null);
    if (step === 1) {
      if (
        username.trim().length < 3 ||
        !email.trim() ||
        !phone.trim() ||
        businessName.trim().length < 2 ||
        businessCategory.trim().length < 2 ||
        businessAddress.trim().length < 5
      ) {
        setError('Lengkapi seluruh informasi identitas bisnis dan kontak dengan benar.');
        return;
      }
      setStep(2);
      return;
    }

    if (step === 2) {
      if (!nibNumber.trim() && !npwpNumber.trim()) {
        setError('Isi minimal salah satu nomor legalitas (NIB atau NPWP).');
        return;
      }
      setStep(3);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (password.length < 6) {
      setError('Kata sandi minimal 6 karakter.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Konfirmasi kata sandi tidak cocok.');
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username,
          email,
          phone,
          password,
          confirmPassword,
          role,
          businessProfile: {
            businessName,
            businessCategory,
            businessAddress,
            description: description || undefined,
            legalType,
            nibNumber: nibNumber || undefined,
            npwpNumber: npwpNumber || undefined,
            documents: [
              {
                documentType,
                fileName,
                fileUrl,
              },
            ],
          },
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error ?? 'Registrasi gagal.');
        return;
      }

      router.push(data.redirectTo);
      router.refresh();
    } catch {
      setError('Gagal terhubung ke server.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* 3-Step Horizontal Stepper */}
      <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-5">
        {BUSINESS_STEP_LABELS.map((label, idx) => {
          const stepNumber = (idx + 1) as 1 | 2 | 3;
          const isActive = step === stepNumber;
          const isDone = step > stepNumber;
          return (
            <div key={label} className="flex flex-1 items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  if (stepNumber < step) {
                    setError(null);
                    setStep(stepNumber);
                  }
                }}
                className={`flex items-center gap-2 text-xs font-semibold transition ${
                  isActive
                    ? 'text-slate-900'
                    : isDone
                      ? 'text-blue-600'
                      : 'text-slate-400'
                }`}
              >
                <span>{stepNumber}</span>
                <span className="whitespace-nowrap">{label}</span>
              </button>
              {idx < BUSINESS_STEP_LABELS.length - 1 && (
                <div className="h-px flex-1 bg-slate-200" />
              )}
            </div>
          );
        })}
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {step === 1 && (
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-slate-900">Informasi Dasar Bisnis</h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                Nama Bisnis / Brand
              </label>
              <input
                type="text"
                required
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                placeholder="Contoh: Royal Catering"
                className={INPUT_CLASS}
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                Kategori Bisnis Utama
              </label>
              <input
                type="text"
                required
                value={businessCategory}
                onChange={(e) => setBusinessCategory(e.target.value)}
                placeholder="Catering, Dekorasi, Talent, dll"
                className={INPUT_CLASS}
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">Username Akun</label>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="contoh: royal_catering"
                className={INPUT_CLASS}
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                Nomor WhatsApp / Telepon
              </label>
              <div className="flex overflow-hidden rounded-xl border border-slate-200/80 bg-slate-100/80 focus-within:border-blue-500 focus-within:bg-white">
                <span className="flex items-center border-r border-slate-200/80 px-3 text-xs font-semibold text-slate-500">
                  +62
                </span>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="81234567890"
                  className="w-full bg-transparent px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">Email Perusahaan</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="hello@company.com"
              className={INPUT_CLASS}
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">Alamat Bisnis</label>
            <input
              type="text"
              required
              value={businessAddress}
              onChange={(e) => setBusinessAddress(e.target.value)}
              placeholder="Alamat lengkap operasional usaha"
              className={INPUT_CLASS}
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">
              Deskripsi Singkat (Opsional)
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ringkasan layanan yang ditawarkan"
              className={INPUT_CLASS}
            />
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="button"
              onClick={handleNextStep}
              className="inline-flex items-center gap-2 rounded-xl bg-neutral-950 px-6 py-2.5 text-sm font-medium text-white transition hover:bg-neutral-800"
            >
              Lanjutkan <span aria-hidden="true">→</span>
            </button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-slate-900">Data Legalitas Usaha</h2>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">Bentuk Legalitas</label>
            <select
              value={legalType}
              onChange={(e) => setLegalType(e.target.value as LegalType)}
              className={INPUT_CLASS}
            >
              {LEGAL_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">Nomor NIB</label>
              <input
                type="text"
                value={nibNumber}
                onChange={(e) => setNibNumber(e.target.value)}
                placeholder="Nomor Induk Berusaha"
                className={INPUT_CLASS}
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">Nomor NPWP</label>
              <input
                type="text"
                value={npwpNumber}
                onChange={(e) => setNpwpNumber(e.target.value)}
                placeholder="Nomor NPWP Usaha"
                className={INPUT_CLASS}
              />
            </div>
          </div>
          <p className="text-xs text-slate-500">Isi minimal salah satu: Nomor NIB atau NPWP.</p>

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={() => {
                setError(null);
                setStep(1);
              }}
              className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Kembali
            </button>
            <button
              type="button"
              onClick={handleNextStep}
              className="inline-flex items-center gap-2 rounded-xl bg-neutral-950 px-6 py-2.5 text-sm font-medium text-white transition hover:bg-neutral-800"
            >
              Lanjutkan <span aria-hidden="true">→</span>
            </button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-slate-900">Dokumen & Keamanan Akun</h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">Jenis Dokumen</label>
              <select
                value={documentType}
                onChange={(e) => setDocumentType(e.target.value as DocumentType)}
                className={INPUT_CLASS}
              >
                {DOCUMENT_TYPES.map((docType) => (
                  <option key={docType} value={docType}>
                    {docType}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                Nama File Dokumen
              </label>
              <input
                type="text"
                required
                value={fileName}
                onChange={(e) => setFileName(e.target.value)}
                placeholder="Contoh: nib-royal-catering.pdf"
                className={INPUT_CLASS}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">
              URL / Referensi Dokumen
            </label>
            <input
              type="text"
              required
              value={fileUrl}
              onChange={(e) => setFileUrl(e.target.value)}
              placeholder="https://... atau referensi file"
              className={INPUT_CLASS}
            />
          </div>

          <div className="grid gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">Kata Sandi</label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimal 6 karakter"
                className={INPUT_CLASS}
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                Konfirmasi Kata Sandi
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Ulangi kata sandi"
                className={INPUT_CLASS}
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={() => {
                setError(null);
                setStep(2);
              }}
              className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Kembali
            </button>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl bg-neutral-950 px-6 py-2.5 text-sm font-medium text-white transition hover:bg-neutral-800 disabled:opacity-50"
            >
              {loading ? 'Memproses...' : `Daftar sebagai ${role === 'PARTNER' ? 'Partner' : 'Vendor'}`}
              <span aria-hidden="true">→</span>
            </button>
          </div>
        </div>
      )}
    </form>
  );
}

function UserRegisterForm() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (password !== confirmPassword) {
      setError('Konfirmasi kata sandi tidak cocok.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username,
          email,
          phone,
          password,
          confirmPassword,
          role: 'USER',
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error ?? 'Registrasi gagal.');
        return;
      }

      router.push(data.redirectTo);
      router.refresh();
    } catch {
      setError('Gagal terhubung ke server.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <h2 className="text-lg font-bold text-slate-900">Informasi Akun User</h2>
        <p className="mt-1 text-xs text-slate-500">
          Lengkapi username, email, nomor telepon, kata sandi, dan konfirmasi.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-700">Username</label>
          <input
            type="text"
            required
            minLength={3}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="contoh: budi_eo"
            className={INPUT_CLASS}
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-700">Nomor Telepon</label>
          <input
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="081234567890"
            className={INPUT_CLASS}
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="block text-xs font-semibold text-slate-700">Email</label>
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="nama@email.com"
          className={INPUT_CLASS}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-700">Kata Sandi</label>
          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Minimal 6 karakter"
            className={INPUT_CLASS}
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-700">
            Konfirmasi Kata Sandi
          </label>
          <input
            type="password"
            required
            minLength={6}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Ulangi kata sandi"
            className={INPUT_CLASS}
          />
        </div>
      </div>

      <div className="flex justify-end pt-2">
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl bg-neutral-950 px-6 py-2.5 text-sm font-medium text-white transition hover:bg-neutral-800 disabled:opacity-50"
        >
          {loading ? 'Memproses...' : 'Daftar sebagai User'}
          <span aria-hidden="true">→</span>
        </button>
      </div>
    </form>
  );
}

function RegisterContent() {
  const searchParams = useSearchParams();
  const roleParam = searchParams.get('role')?.toUpperCase();
  const initialRole: RegisterableRole = REGISTERABLE_ROLES.includes(roleParam as RegisterableRole)
    ? (roleParam as RegisterableRole)
    : 'VENDOR';

  const [activeRole, setActiveRole] = useState<RegisterableRole>(initialRole);
  const currentConfig = REGISTER_ROLES.find((r) => r.role === activeRole) ?? REGISTER_ROLES[2];

  return (
    <AuthShell
      badge={currentConfig.badge}
      headingLead={currentConfig.headingLead}
      headingAccent="EOHub"
      subtitle={currentConfig.subtitle}
      infoTitle={currentConfig.infoTitle}
      infoSteps={currentConfig.infoSteps}
      topActionHref="/login"
      topActionLabel="Login"
    >
      <div className="mb-6 border-b border-slate-100 pb-5">
        <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
          Daftar Sebagai
        </p>
        <div className="grid grid-cols-3 gap-2">
          {REGISTER_ROLES.map((item) => {
            const isActive = item.role === activeRole;
            return (
              <button
                key={item.role}
                type="button"
                onClick={() => setActiveRole(item.role)}
                className={`rounded-xl px-3 py-2 text-xs font-semibold transition ${
                  isActive
                    ? 'bg-neutral-950 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {activeRole === 'USER' ? (
        <UserRegisterForm />
      ) : (
        <BusinessRegisterForm key={activeRole} role={activeRole} />
      )}

      <p className="mt-6 border-t border-slate-100 pt-5 text-center text-xs text-slate-500">
        Sudah punya akun?{' '}
        <Link href="/login" className="font-semibold text-blue-600 hover:underline">
          Masuk di sini
        </Link>
      </p>
    </AuthShell>
  );
}

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#F8FAFC] text-sm text-slate-500">
          Memuat...
        </main>
      }
    >
      <RegisterContent />
    </Suspense>
  );
=======
import type { Metadata } from "next";
import AuthRegisterPage from "@/components/shared/auth-register-page";

export const metadata: Metadata = {
  title: "Buat Akun - EOHub",
  description: "Pilih jenis akun EOHub yang ingin dibuat.",
};

export default function Page() {
  return <AuthRegisterPage />;
>>>>>>> 7853a44c6780a9c2e8a41ac73642dd63de0103b2
}
