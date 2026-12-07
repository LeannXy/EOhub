import type { Metadata } from 'next';
import { RegisterView } from '@/components/auth/register/RegisterView';

export const metadata: Metadata = {
  title: 'Registrasi Vendor - EOHub',
};

export default function RegisterVendorPage() {
  return <RegisterView initialRole="VENDOR" lockedRoute />;
}
