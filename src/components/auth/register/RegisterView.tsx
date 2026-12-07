'use client';

import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import AuthBranding from '@/components/shared/auth-branding';
import { AuthLogo } from '@/components/ui/auth-controls';
import type { RegisterableRole } from '@/types/auth';
import { BusinessRegisterForm } from './BusinessRegisterForm';
import { ClientRegisterForm } from './ClientRegisterForm';
import { ROLE_CARDS } from './constants';
import { RoleSelector } from './RoleSelector';

interface RegisterViewProps {
  initialRole?: RegisterableRole | null;
  lockedRoute?: boolean;
}

export function RegisterView({ initialRole = null, lockedRoute = false }: RegisterViewProps) {
  const [selectedRole, setSelectedRole] = useState<RegisterableRole | null>(initialRole);
  const activeCard = ROLE_CARDS.find((card) => card.role === selectedRole) ?? null;

  return (
    <main className="auth-page min-h-screen bg-canvas font-eohub text-navy lg:flex">
      <AuthBranding />
      <section className="relative flex min-h-screen w-full items-center justify-center px-5 py-10 lg:w-1/2 lg:px-10 xl:px-14">
        <div className="w-full max-w-[560px]">
          <div className="mb-6">
            <AuthLogo />

            {selectedRole && (
              <div className="mt-4">
                {lockedRoute ? (
                  <Link
                    href="/register"
                    className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-electric hover:text-navy"
                  >
                    <ArrowLeft size={14} aria-hidden="true" />
                    Pilih jenis akun lain
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => setSelectedRole(null)}
                    className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-electric hover:text-navy"
                  >
                    <ArrowLeft size={14} aria-hidden="true" />
                    Ganti jenis akun
                  </button>
                )}
              </div>
            )}

            <h1 className="mt-4 text-[30px] font-bold leading-[1.12] tracking-[-.04em] lg:text-[34px]">
              {activeCard ? `Daftar sebagai ${activeCard.label}` : 'Buat Akun EOHub'}
            </h1>
            <p className="mt-2 text-sm leading-[1.55] text-muted">
              {activeCard
                ? activeCard.description
                : 'Pilih jenis akun Anda terlebih dahulu agar formulir tampil rapi sesuai kebutuhan.'}
            </p>
          </div>

          {!selectedRole && <RoleSelector onSelect={setSelectedRole} />}

          {selectedRole === 'USER' && <ClientRegisterForm />}

          {(selectedRole === 'PARTNER' || selectedRole === 'VENDOR') && (
            <BusinessRegisterForm key={selectedRole} role={selectedRole} />
          )}

          <p className="mt-7 text-center text-[12px] text-muted">
            Sudah punya akun?{' '}
            <Link href="/login" className="font-semibold text-electric hover:text-navy">
              Masuk di sini
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
