import { BadgeCheck, Building2, UserRound } from 'lucide-react';
import type { RegisterableRole } from '@/types/auth';

export interface RoleCardOption {
  role: RegisterableRole;
  label: string;
  subtitle: string;
  description: string;
  Icon: typeof UserRound;
}

export const ROLE_CARDS: readonly RoleCardOption[] = [
  {
    role: 'USER',
    label: 'Client',
    subtitle: 'Pengguna & Penyelenggara Acara',
    description: 'Cari vendor terpercaya, atur kebutuhan acara, dan pantau anggaran Anda.',
    Icon: UserRound,
  },
  {
    role: 'PARTNER',
    label: 'Partner',
    subtitle: 'Mitra Kolaborasi Ekosistem',
    description: 'Berkolaborasi bersama EOHub dalam pengelolaan dan dukungan operasional acara.',
    Icon: BadgeCheck,
  },
  {
    role: 'VENDOR',
    label: 'Vendor',
    subtitle: 'Penyedia Jasa & Layanan Acara',
    description: 'Tawarkan layanan Anda dan jangkau klien korporat maupun personal di EOHub.',
    Icon: Building2,
  },
];

export const BUSINESS_CATEGORIES = [
  'All in One',
  'Wedding Planner / Organizer',
  'Event Organizer',
  'Catering',
  'Dekorasi & Florist',
  'Fotografi & Videografi',
  'Venue',
  'Sound System & Lighting',
  'MC & Entertainment',
  'Lainnya',
] as const;

export const PRICE_RANGES = [
  'Di bawah Rp 40.000.000',
  'Rp 40.000.000 - Rp 80.000.000',
  'Di atas Rp 80.000.000',
] as const;

export const REFERRAL_SOURCES = [
  'Dihubungi oleh tim telemarketing kami',
  'Anda menerima satu email dari kami',
  'Dari media sosial kami',
  'Melalui iklan atau promosi kami',
  'Dari vendor lain',
  'Dari klien Anda',
  'Lainnya',
] as const;

export const SOCIAL_MEDIA_OPTIONS = [
  'Instagram',
  'TikTok',
  'Facebook',
  'YouTube',
  'LinkedIn',
] as const;

export const AD_OPTIONS = [
  'Google Ads',
  'Instagram Ads',
  'TikTok Ads',
  'Event Expo',
] as const;

export const BUSINESS_STEP_LABELS = [
  'Tentang Akun',
  'Tentang Bisnis',
  'Rentang Harga',
] as const;

export function formatPhoneWith62(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('62')) return `+${digits}`;
  if (digits.startsWith('0')) return `+62${digits.slice(1)}`;
  return `+62${digits}`;
}

export function fieldInputClass(hasError?: string): string {
  return hasError
    ? 'border-red-400 bg-red-50/40 focus:border-red-500 focus:ring-red-200'
    : '';
}

export function selectInputClass(hasError?: string): string {
  return `h-12 w-full rounded-[12px] border px-4 text-[13px] text-navy outline-none transition focus:ring-2 ${
    hasError
      ? 'border-red-400 bg-red-50/40 focus:border-red-500 focus:ring-red-200'
      : 'border-[#cfd5df] bg-white focus:border-electric focus:ring-electric/15'
  }`;
}
