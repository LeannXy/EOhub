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
    <main className="auth-page min-h-screen bg-white font-eohub text-navy lg:grid lg:grid-cols-2">
      <div className="relative hidden h-screen min-h-screen overflow-hidden lg:sticky lg:top-0 lg:block">
        <AuthBranding />
      </div>
      <section className="relative flex min-h-screen w-full items-center justify-center px-6 py-10 lg:px-12 lg:py-12">
        <div className="w-full max-w-[420px]">
          <div className="mb-6">
            <div className="mb-7 lg:hidden">
              <AuthLogo />
            </div>

            {selectedRole && (
              <div className="mb-4">
                {lockedRoute ? (
                  <Link
                    href="/register"
                    className="inline-flex items-center gap-1.5 text-[11px] font-medium text-electric hover:underline"
                  >
                    <ArrowLeft size={14} aria-hidden="true" />
                    Pilih jenis akun lain
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => setSelectedRole(null)}
                    className="inline-flex items-center gap-1.5 text-[11px] font-medium text-electric hover:underline"
                  >
                    <ArrowLeft size={14} aria-hidden="true" />
                    Ganti jenis akun
                  </button>
                )}
              </div>
            )}

            <h1 className="flex items-center gap-2 text-[24px] font-semibold leading-tight tracking-[-.03em]">
              {activeCard ? `Buat akun ${activeCard.label}` : 'Buat akun'}
            </h1>
            <p className="mt-1 text-[12px] leading-[1.6] text-[#4c4c4c]">
              {activeCard
                ? activeCard.description
                : 'Pilih jenis akun yang sesuai untuk melanjutkan.'}
            </p>
          </div>

          {!selectedRole && <RoleSelector onSelect={setSelectedRole} />}

          {(selectedRole === 'USER' || selectedRole === 'CLIENT_CORPORATE') && (
            <ClientRegisterForm role={selectedRole} />
          )}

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
