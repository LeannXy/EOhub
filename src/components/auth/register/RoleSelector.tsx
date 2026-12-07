'use client';

import { ArrowRight } from 'lucide-react';
import type { RegisterableRole } from '@/types/auth';
import { ROLE_CARDS } from './constants';

interface RoleSelectorProps {
  onSelect: (role: RegisterableRole) => void;
}

export function RoleSelector({ onSelect }: RoleSelectorProps) {
  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <h2 className="text-[16px] font-semibold text-navy">Pilih Jenis Akun</h2>
        <p className="text-[12px] text-muted">
          Pilih salah satu peran di bawah ini untuk menampilkan formulir pendaftaran yang sesuai.
        </p>
      </div>

      <div className="grid gap-3">
        {ROLE_CARDS.map(({ role, label, subtitle, description, Icon }) => (
          <button
            key={role}
            type="button"
            onClick={() => onSelect(role)}
            className="group flex w-full items-center justify-between gap-4 rounded-[16px] border border-line bg-white p-4 text-left transition hover:border-electric hover:bg-[#f5f8ff] hover:shadow-[0_10px_28px_rgb(0_81_213_/_8%)]"
          >
            <div className="flex items-start gap-3.5">
              <span className="grid size-11 shrink-0 place-items-center rounded-[12px] bg-[#edf3ff] text-electric transition group-hover:bg-electric group-hover:text-white">
                <Icon size={20} aria-hidden="true" />
              </span>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[14px] font-bold text-navy">{label}</span>
                  <span className="rounded-full bg-canvas px-2 py-0.5 text-[10px] font-semibold text-muted">
                    {subtitle}
                  </span>
                </div>
                <p className="mt-1 text-[12px] leading-relaxed text-muted">{description}</p>
              </div>
            </div>
            <ArrowRight
              size={18}
              className="shrink-0 text-muted transition group-hover:translate-x-0.5 group-hover:text-electric"
              aria-hidden="true"
            />
          </button>
        ))}
      </div>
    </div>
  );
}
