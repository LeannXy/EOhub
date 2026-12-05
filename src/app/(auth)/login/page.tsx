<<<<<<< HEAD
'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useState, type FormEvent } from 'react';
import { AuthShell, type TimelineStepItem } from '@/components/auth/AuthShell';
import { LOGIN_PORTALS, type LoginPortal } from '@/types/auth';

interface PortalFormConfig {
  portal: LoginPortal;
  label: string;
  title: string;
  description: string;
  placeholderIdentifier: string;
}

const PORTAL_FORMS: PortalFormConfig[] = [
  {
    portal: 'user',
    label: 'User',
    title: 'Login User',
    description: 'Khusus untuk akun pengguna dengan role USER.',
    placeholderIdentifier: 'user@eohub.test / 081111111101',
  },
  {
    portal: 'partner',
    label: 'Partner',
    title: 'Login Partner',
    description: 'Khusus untuk akun mitra dengan role PARTNER.',
    placeholderIdentifier: 'partner@eohub.test / 081111111102',
  },
  {
    portal: 'vendor_admin',
    label: 'Vendor & Admin',
    title: 'Login Vendor & Admin',
    description: 'Portal gabungan untuk role VENDOR dan ADMIN.',
    placeholderIdentifier: 'vendor@eohub.test / admin@eohub.test',
  },
];

const LOGIN_INFO_STEPS: readonly TimelineStepItem[] = [
  {
    title: 'Pilih Portal Sesuai Role',
    description: 'User, Partner, dan Vendor/Admin memiliki jalur autentikasi yang terpisah.',
  },
  {
    title: 'Login Email atau Nomor',
    description: 'Gunakan email atau nomor telepon terdaftar beserta kata sandi Anda.',
  },
  {
    title: 'Akses Dashboard Terproteksi',
    description: 'Sistem otomatis mengarahkan ke dashboard sesuai role akun Anda.',
  },
];

const INPUT_CLASS =
  'w-full rounded-xl border border-slate-200/80 bg-slate-100/80 px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-blue-500 focus:bg-white focus:outline-none';

function PortalLoginForm({ config }: { config: PortalFormConfig }) {
  const router = useRouter();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          identifier,
          password,
          portal: config.portal,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.ok) {
        setError(data.error ?? 'Login gagal.');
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
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-slate-900">{config.title}</h2>
        <p className="mt-1 text-sm text-slate-500">{config.description}</p>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="space-y-1.5">
        <label
          htmlFor={`identifier-${config.portal}`}
          className="block text-xs font-semibold text-slate-700"
        >
          Email atau Nomor Telepon
        </label>
        <input
          id={`identifier-${config.portal}`}
          type="text"
          required
          value={identifier}
          onChange={(e) => setIdentifier(e.target.value)}
          placeholder={config.placeholderIdentifier}
          className={INPUT_CLASS}
        />
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor={`password-${config.portal}`}
          className="block text-xs font-semibold text-slate-700"
        >
          Kata Sandi
        </label>
        <input
          id={`password-${config.portal}`}
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Minimal 6 karakter"
          className={INPUT_CLASS}
        />
      </div>

      <div className="flex items-center justify-end pt-1">
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl bg-neutral-950 px-6 py-2.5 text-sm font-medium text-white transition hover:bg-neutral-800 disabled:opacity-50"
        >
          {loading ? 'Memproses...' : `Masuk sebagai ${config.label}`}
          <span aria-hidden="true">→</span>
        </button>
      </div>
    </form>
  );
}

function LoginContent() {
  const searchParams = useSearchParams();
  const portalParam = searchParams.get('portal');
  const initialPortal: LoginPortal = LOGIN_PORTALS.includes(portalParam as LoginPortal)
    ? (portalParam as LoginPortal)
    : 'user';

  const [activePortal, setActivePortal] = useState<LoginPortal>(initialPortal);
  const currentConfig = PORTAL_FORMS.find((f) => f.portal === activePortal) ?? PORTAL_FORMS[0];

  return (
    <AuthShell
      badge="Portal Autentikasi"
      headingLead="Masuk Bersama"
      headingAccent="EOHub"
      subtitle="Akses sistem manajemen acara, kemitraan, dan vendor melalui portal login yang terpisah sesuai role akun Anda."
      infoTitle="Panduan Login"
      infoSteps={LOGIN_INFO_STEPS}
      topActionHref="/register"
      topActionLabel="Daftar Akun"
    >
      <div className="mb-6 border-b border-slate-100 pb-5">
        <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
          Pilih Portal Login
        </p>
        <div className="grid grid-cols-3 gap-2">
          {PORTAL_FORMS.map((item) => {
            const isActive = item.portal === activePortal;
            return (
              <button
                key={item.portal}
                type="button"
                onClick={() => setActivePortal(item.portal)}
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

      <PortalLoginForm key={currentConfig.portal} config={currentConfig} />

      <div className="mt-6 flex flex-col gap-3 border-t border-slate-100 pt-5 text-xs text-slate-500">
        <p>
          Belum punya akun (User / Partner / Vendor)?{' '}
          <Link href="/register" className="font-semibold text-blue-600 hover:underline">
            Daftar di sini
          </Link>
        </p>
        <div className="rounded-xl bg-slate-50 p-3 text-[11px] text-slate-500">
          <p className="mb-1 font-semibold text-slate-700">Akun Seed (`npm run db:seed`):</p>
          <ul className="grid gap-0.5 sm:grid-cols-2">
            <li>USER: user@eohub.test / user12345</li>
            <li>PARTNER: partner@eohub.test / partner12345</li>
            <li>VENDOR: vendor@eohub.test / vendor12345</li>
            <li>ADMIN: admin@eohub.test / admin12345</li>
          </ul>
        </div>
      </div>
    </AuthShell>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#F8FAFC] text-sm text-slate-500">
          Memuat...
        </main>
      }
    >
      <LoginContent />
    </Suspense>
  );
=======
import type { Metadata } from "next";
import AuthLoginPage from "@/components/shared/auth-login-page";

export const metadata: Metadata = {
  title: "Masuk - EOHub",
  description:
    "Masuk ke EOHub sebagai User, Vendor, atau Partner.",
};

export default function Page() {
  return <AuthLoginPage />;
>>>>>>> 7853a44c6780a9c2e8a41ac73642dd63de0103b2
}
