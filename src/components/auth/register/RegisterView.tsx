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
  const isClientRole = selectedRole === 'USER';
  const hasSplitLayout = Boolean(activeCard && !isClientRole);

  return (
    <main className={`auth-page min-h-screen bg-canvas font-eohub text-navy ${
      hasSplitLayout
        ? 'lg:grid lg:grid-cols-2'
        : isClientRole
          ? 'flex items-center justify-center'
          : 'flex items-center justify-center py-12'
    }`}>
      {hasSplitLayout && (
        <div className="relative hidden h-screen min-h-screen overflow-hidden lg:sticky lg:top-0 lg:block">
          <AuthBranding />
        </div>
      )}
      <section className={`relative flex w-full items-center justify-center ${
        isClientRole
          ? 'px-4 py-4'
          : 'px-6 py-10 lg:px-12 lg:py-12'
      } ${
        activeCard ? 'min-h-screen' : ''
      }`}>
        <div className={`w-full ${
          isClientRole
            ? 'max-w-[500px] rounded-[16px] bg-white p-5 shadow-[0_4px_20px_rgb(20_33_61_/_5%)] min-[621px]:p-6'
            : activeCard
              ? 'max-w-[420px]'
              : 'max-w-[900px]'
        }`}>
          <div className={`mb-4 ${activeCard && !isClientRole ? '' : 'text-center'}`}>
            {hasSplitLayout && (
              <div className="mb-7 lg:hidden">
                <AuthLogo />
              </div>
            )}

            {selectedRole && (
              <div className="mb-3 flex items-center border-b border-line pb-3">
                {lockedRoute ? (
                  <Link
                    href="/register"
                    className="inline-flex items-center gap-1.5 rounded-[8px] border border-line bg-white px-3 py-2 text-[11px] font-medium text-navy transition hover:border-electric hover:text-electric"
                  >
                    <ArrowLeft size={14} aria-hidden="true" />
                    Pilih jenis akun lain
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => setSelectedRole(null)}
                    className="inline-flex items-center gap-1.5 rounded-[8px] border border-line bg-white px-3 py-2 text-[11px] font-medium text-navy transition hover:border-electric hover:text-electric"
                  >
                    <ArrowLeft size={14} aria-hidden="true" />
                    Ganti jenis akun
                  </button>
                )}
              </div>
            )}

            {isClientRole ? (
              <>
                <h1 className="text-[26px] font-bold tracking-[-.04em] text-navy">
                  EOHub
                </h1>
                <h2 className="mt-2 text-[20px] font-semibold leading-[1.35] text-navy">
                  Bergabung dengan EOHub
                </h2>
                <p className="mt-1 text-[13px] leading-[1.5] text-muted">
                  Mulai rencanakan acara impian Anda hari ini.
                </p>
              </>
            ) : (
              <>
                <h1 className={`flex items-center gap-2 font-semibold leading-tight tracking-[-.03em] ${
                  activeCard ? 'text-[24px]' : 'justify-center text-[clamp(28px,4vw,38px)]'
                }`}>
                  {activeCard ? `Buat akun ${activeCard.label}` : 'Mulai Bersama EOHub'}
                </h1>
                <p className="mt-2 text-[12px] leading-[1.6] text-muted">
                  {activeCard
                    ? activeCard.description
                    : 'Anda ingin menggunakan EOHub sebagai?'}
                </p>
              </>
            )}
          </div>

          {!selectedRole && (
            <>
              <RoleSelector onSelect={setSelectedRole} />
              <div className="mt-5 flex justify-center">
                <Link
                  href="/"
                  className="inline-flex items-center gap-1.5 text-[11px] font-medium text-electric hover:underline"
                >
                  <ArrowLeft size={14} aria-hidden="true" />
                  Kembali ke landing page
                </Link>
              </div>
            </>
          )}

          {(selectedRole === 'USER' || selectedRole === 'CLIENT_CORPORATE') && (
            <ClientRegisterForm role={selectedRole} />
          )}

          {(selectedRole === 'PARTNER' || selectedRole === 'VENDOR') && (
            <BusinessRegisterForm key={selectedRole} role={selectedRole} />
          )}

          {activeCard && (
            <p className="mt-5 text-center text-[12px] text-muted">
              Sudah punya akun?{' '}
              <Link href="/login" className="font-semibold text-electric hover:text-navy">
                Masuk di sini
              </Link>
            </p>
          )}
        </div>
      </section>
    </main>
  );
}
