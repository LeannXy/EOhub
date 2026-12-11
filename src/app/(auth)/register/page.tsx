'use client';

import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import { RegisterView } from '@/components/auth/register/RegisterView';
import type { RegisterableRole } from '@/types/auth';

const ROLE_PARAM_MAP: Record<string, RegisterableRole> = {
  client: 'USER',
  user: 'USER',
  client_corporate: 'CLIENT_CORPORATE',
  partner: 'CLIENT_CORPORATE',
  vendor: 'VENDOR',
};

function RegisterWithQuery() {
  const searchParams = useSearchParams();
  const roleParam = searchParams.get('role')?.toLowerCase() ?? '';
  const initialRole = ROLE_PARAM_MAP[roleParam] ?? null;

  return <RegisterView key={initialRole ?? 'chooser'} initialRole={initialRole} />;
}

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-canvas font-eohub text-sm text-muted">
          Memuat...
        </main>
      }
    >
      <RegisterWithQuery />
    </Suspense>
  );
}
