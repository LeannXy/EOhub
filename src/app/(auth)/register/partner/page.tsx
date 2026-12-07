import type { Metadata } from 'next';
import { RegisterView } from '@/components/auth/register/RegisterView';

export const metadata: Metadata = {
  title: 'Registrasi Partner - EOHub',
};

export default function RegisterPartnerPage() {
  return <RegisterView initialRole="PARTNER" lockedRoute />;
}
