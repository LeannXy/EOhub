'use client';

import { ArrowRight } from 'lucide-react';
import { AuthButton, AuthField, AuthInput, PasswordInput } from '@/components/ui/auth-controls';
import { fieldInputClass, registerPrimaryButtonClass } from '../constants';

export interface AccountStepValues {
  username: string;
  phone: string;
  businessPhone: string;
  useSamePhone: boolean;
  email: string;
  password: string;
  confirmPassword: string;
}

interface AccountStepProps {
  values: AccountStepValues;
  fieldErrors: Record<string, string>;
  onChange: <K extends keyof AccountStepValues>(key: K, value: AccountStepValues[K]) => void;
  onNext: () => void;
}

export function AccountStep({ values, fieldErrors, onChange, onNext }: AccountStepProps) {
  const effectiveBusinessPhone = values.useSamePhone ? values.phone : values.businessPhone;

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-[13px] font-semibold text-navy">Akun penanggung jawab</h2>
      </div>

      <AuthField label="Nama Anda *" htmlFor="register-name">
        <AuthInput
          id="register-name"
          type="text"
          name="username"
          required
          autoComplete="name"
          value={values.username}
          onChange={(e) => onChange('username', e.target.value)}
          placeholder="Contoh: Budi Santoso"
          aria-invalid={Boolean(fieldErrors.username)}
          className={fieldInputClass(fieldErrors.username)}
        />
        {fieldErrors.username && (
          <p className="text-[11px] font-medium text-red-600">{fieldErrors.username}</p>
        )}
      </AuthField>

      <AuthField label="Nomor Ponsel *" htmlFor="register-phone">
        <div
          className={`flex h-[39px] overflow-hidden rounded-[4px] border bg-white transition focus-within:ring-2 ${
            fieldErrors.phone
              ? 'border-red-400 focus-within:border-red-500 focus-within:ring-red-200'
              : 'border-[#d4d4d4] focus-within:border-[#888] focus-within:ring-0'
          }`}
        >
          <span className="flex items-center border-r border-line bg-[#f7f7f7] px-3 text-[11px] font-medium text-[#4c4c4c]">
            +62
          </span>
          <input
            id="register-phone"
            type="tel"
            name="phone"
            inputMode="tel"
            autoComplete="tel"
            required
            value={values.phone}
            onChange={(e) => onChange('phone', e.target.value)}
            placeholder="81234567890"
            aria-invalid={Boolean(fieldErrors.phone)}
            className="w-full bg-transparent px-3 text-[12px] text-navy outline-none placeholder:text-[#9aa1ad]"
          />
        </div>
        {fieldErrors.phone && (
          <p className="text-[11px] font-medium text-red-600">{fieldErrors.phone}</p>
        )}
      </AuthField>

      <div className="grid gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label htmlFor="register-business-phone" className="text-[12px] font-semibold text-navy">
            Nomor Telepon Perusahaan
          </label>
          <button
            type="button"
            onClick={() => onChange('useSamePhone', !values.useSamePhone)}
            className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition ${
              values.useSamePhone
                ? 'bg-electric text-white'
                : 'bg-[#edf3ff] text-electric hover:bg-electric/15'
            }`}
          >
            {values.useSamePhone ? '✓ Disamakan dengan nomor ponsel' : 'Samakan nomor ponsel saya'}
          </button>
        </div>
        <div
          className={`flex h-[39px] overflow-hidden rounded-[4px] border bg-white transition focus-within:ring-2 ${
            fieldErrors.businessPhone
              ? 'border-red-400 focus-within:border-red-500 focus-within:ring-red-200'
              : 'border-[#d4d4d4] focus-within:border-[#888] focus-within:ring-0'
          }`}
        >
          <span className="flex items-center border-r border-line bg-[#f7f7f7] px-3 text-[11px] font-medium text-[#4c4c4c]">
            +62
          </span>
          <input
            id="register-business-phone"
            type="tel"
            name="businessPhone"
            inputMode="tel"
            autoComplete="tel"
            disabled={values.useSamePhone}
            value={effectiveBusinessPhone}
            onChange={(e) => onChange('businessPhone', e.target.value)}
            placeholder="Masukkan nomor telepon perusahaan"
            aria-invalid={Boolean(fieldErrors.businessPhone)}
            className="w-full bg-transparent px-3 text-[12px] text-navy outline-none placeholder:text-[#9aa1ad] disabled:cursor-not-allowed disabled:bg-canvas/70 disabled:text-muted"
          />
        </div>
        {fieldErrors.businessPhone && (
          <p className="text-[11px] font-medium text-red-600">{fieldErrors.businessPhone}</p>
        )}
      </div>

      <AuthField label="Alamat Email *" htmlFor="register-email">
        <AuthInput
          id="register-email"
          type="email"
          name="email"
          required
          autoComplete="email"
          value={values.email}
          onChange={(e) => onChange('email', e.target.value)}
          placeholder="hello@perusahaan.com"
          aria-invalid={Boolean(fieldErrors.email)}
          className={fieldInputClass(fieldErrors.email)}
        />
        {fieldErrors.email && (
          <p className="text-[11px] font-medium text-red-600">{fieldErrors.email}</p>
        )}
      </AuthField>

      <div className="grid gap-[10px] lg:grid-cols-2">
        <div>
          <PasswordInput
            label="Kata Sandi *"
            aria-invalid={Boolean(fieldErrors.password)}
            value={values.password}
            onChange={(val) => onChange('password', val)}
            placeholder="Minimal 6 karakter"
            autoComplete="new-password"
            required
            className={fieldInputClass(fieldErrors.password)}
          />
          {fieldErrors.password && (
            <p className="mt-1.5 text-[11px] font-medium text-red-600">{fieldErrors.password}</p>
          )}
        </div>

        <div>
          <PasswordInput
            label="Konfirmasi Kata Sandi *"
            aria-invalid={Boolean(fieldErrors.confirmPassword)}
            value={values.confirmPassword}
            onChange={(val) => onChange('confirmPassword', val)}
            placeholder="Ulangi kata sandi"
            autoComplete="new-password"
            required
            className={fieldInputClass(fieldErrors.confirmPassword)}
          />
          {fieldErrors.confirmPassword && (
            <p className="mt-1.5 text-[11px] font-medium text-red-600">
              {fieldErrors.confirmPassword}
            </p>
          )}
        </div>
      </div>

      <div className="pt-1">
        <AuthButton type="button" onClick={onNext} className={registerPrimaryButtonClass}>
          Lanjut ke Tentang Bisnis
          <ArrowRight size={16} aria-hidden="true" />
        </AuthButton>
      </div>
    </div>
  );
}
