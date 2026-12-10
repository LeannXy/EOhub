import type { Metadata } from 'next';
import { RegisterView } from '@/components/auth/register/RegisterView';

export const metadata: Metadata = {
  title: 'Registrasi Corporate Partner - EOHub',
};

export default function RegisterPartnerPage() {
  return <RegisterView initialRole="CLIENT_CORPORATE" lockedRoute />;
}
