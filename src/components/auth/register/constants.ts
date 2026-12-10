import { BadgeCheck, Building2, BriefcaseBusiness, UserRound } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { RegisterableRole } from '@/types/auth';

export interface RoleCardOption {
  role: RegisterableRole;
  label: string;
  description: string;
  Icon: LucideIcon;
}

export const ROLE_CARDS: readonly RoleCardOption[] = [
  {
    role: 'USER',
    label: 'Personal',
    description: 'Rencanakan wedding, ulang tahun, dan acara pribadi.',
    Icon: UserRound,
  },
  {
    role: 'CLIENT_CORPORATE',
    label: 'Client Korporat',
    description: 'Kelola event perusahaan, kalender, anggaran, dan tim Anda.',
    Icon: BriefcaseBusiness,
  },
  {
    role: 'PARTNER',
    label: 'Perusahaan / Instansi',
    description: 'Kelola kebutuhan event organisasi secara rutin.',
    Icon: BadgeCheck,
  },
  {
    role: 'VENDOR',
    label: 'Vendor',
    description: 'Bergabung menjadi partner penyedia layanan EOHub.',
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
  'Akun',
  'Bisnis',
  'Harga',
  'Ringkasan',
] as const;

export const registerButtonClass =
  '!h-[39px] !rounded-[4px] !px-4 !text-[11px] !font-medium';
export const registerPrimaryButtonClass =
  `${registerButtonClass} !bg-[#0754d6] hover:!bg-[#0648b9]`;

export function formatPhoneWith62(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('62')) return `+${digits}`;
  if (digits.startsWith('0')) return `+62${digits.slice(1)}`;
  return `+62${digits}`;
}

export function fieldInputClass(hasError?: string): string {
  return hasError
    ? '!h-[39px] !rounded-[4px] !border-red-400 !bg-red-50/40 !px-3 !text-[12px] focus:!border-red-500 focus:!ring-red-200'
    : '!h-[39px] !rounded-[4px] !border-[#d4d4d4] !px-3 !text-[12px] focus:!border-[#888] focus:!ring-0';
}

export function selectInputClass(hasError?: string): string {
  return `!h-[39px] w-full !appearance-none !rounded-[4px] border !px-3 !pr-9 text-[12px] text-navy outline-none transition focus:ring-2 ${
    hasError
      ? '!border-red-400 !bg-red-50/40 focus:!border-red-500 focus:!ring-red-200'
      : '!border-[#d4d4d4] bg-white focus:!border-electric focus:!ring-electric/15'
  }`;
}
