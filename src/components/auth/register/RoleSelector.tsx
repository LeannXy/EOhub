'use client';

import { ArrowRight } from 'lucide-react';
import type { RegisterableRole } from '@/types/auth';
import { ROLE_CARDS } from './constants';

interface RoleSelectorProps {
  onSelect: (role: RegisterableRole) => void;
}

export function RoleSelector({ onSelect }: RoleSelectorProps) {
  return (
    <fieldset className="grid gap-2">
      <legend className="mb-1.5 text-[11px] font-medium text-[#383838]">Jenis akun</legend>
      {ROLE_CARDS.map(({ role, label, description, Icon }) => (
        <button
          key={role}
          type="button"
          onClick={() => onSelect(role)}
          className="group flex min-h-[58px] w-full items-center justify-between gap-4 border border-[#d4d4d4] bg-white px-3 py-2.5 text-left transition-colors hover:border-[#888] hover:bg-[#f8f8f8]"
        >
          <div className="flex min-w-0 items-center gap-3">
            <span className="grid size-8 shrink-0 place-items-center border border-line text-navy">
              <Icon size={16} aria-hidden="true" />
            </span>
            <div>
              <span className="text-[12px] font-semibold text-navy">{label}</span>
              <p className="mt-0.5 text-[11px] leading-[1.5] text-[#4c4c4c]">{description}</p>
            </div>
          </div>
          <ArrowRight
            size={16}
            className="shrink-0 text-[#777] transition group-hover:translate-x-0.5 group-hover:text-electric"
            aria-hidden="true"
          />
        </button>
      ))}
    </fieldset>
  );
}
