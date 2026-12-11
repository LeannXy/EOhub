'use client';

import type { RegisterableRole } from '@/types/auth';
import { ROLE_CARDS } from './constants';

interface RoleSelectorProps {
  onSelect: (role: RegisterableRole) => void;
}

export function RoleSelector({ onSelect }: RoleSelectorProps) {
  return (
    <fieldset className="grid gap-3 md:grid-cols-3">
      <legend className="sr-only">Pilih jenis akun</legend>
      {ROLE_CARDS.map(({ role, label, description, Icon }) => (
        <button
          key={role}
          type="button"
          onClick={() => onSelect(role)}
          className="group flex min-h-[190px] w-full flex-col items-center rounded-[16px] border border-line bg-white px-4 py-4 text-center transition-[border-color,box-shadow,transform] hover:-translate-y-0.5 hover:border-[#9caabd] hover:shadow-[0_12px_28px_rgb(0_10_36_/_8%)] max-[620px]:min-h-[180px] max-[620px]:px-4 max-[620px]:py-3"
        >
          <span className="mb-2.5 grid size-12 place-items-center rounded-full bg-[#edf2ff] text-navy transition-transform group-hover:scale-105 max-[620px]:mb-2 max-[620px]:size-10">
            <Icon size={23} aria-hidden="true" className="max-[620px]:size-5" />
          </span>
          <span className="text-[15px] font-semibold text-navy max-[620px]:text-[14px]">{label}</span>
          <span className="mt-1 flex-1 text-[11px] leading-[1.55] text-muted max-[620px]:text-[10px]">
            {description}
          </span>
          <span className={`mt-3 inline-flex min-h-10 w-full items-center justify-center rounded-[9px] px-4 text-[10px] font-semibold transition-colors max-[620px]:min-h-9 ${
            role === 'CLIENT_CORPORATE'
              ? 'bg-navy text-white group-hover:bg-electric'
              : 'bg-[#f0f2f5] text-navy group-hover:bg-navy group-hover:text-white'
          }`}>
            {role === 'VENDOR' ? 'Daftar Vendor' : role === 'CLIENT_CORPORATE' ? 'Pilih Corporate Partner' : 'Pilih Personal'}
          </span>
        </button>
      ))}
    </fieldset>
  );
}
