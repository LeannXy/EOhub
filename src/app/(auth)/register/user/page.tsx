import type { Metadata } from 'next';
import { RegisterView } from '@/components/auth/register/RegisterView';

export const metadata: Metadata = {
  title: 'Registrasi Client - EOHub',
};

export default function RegisterUserPage() {
  return <RegisterView initialRole="USER" lockedRoute />;
}
