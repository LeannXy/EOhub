'use client';

import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import AuthLoginPage, { type LoginRole } from '@/components/shared/auth-login-page';

const PORTAL_TO_ROLE: Record<string, LoginRole> = {
  user: 'User',
  partner: 'Partner',
  vendor: 'Vendor',
  admin: 'Vendor',
  vendor_admin: 'Vendor',
};

function LoginWithPortal() {
  const searchParams = useSearchParams();
  const portal = searchParams.get('portal')?.toLowerCase() ?? '';
  const initialRole: LoginRole = PORTAL_TO_ROLE[portal] ?? 'User';

  return <AuthLoginPage initialRole={initialRole} />;
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-canvas font-eohub text-sm text-muted">
          Memuat...
        </main>
      }
    >
      <LoginWithPortal />
    </Suspense>
  );
}
