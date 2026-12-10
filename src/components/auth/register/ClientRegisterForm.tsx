'use client';

import {
  AlertCircle,
  ArrowRight,
  LockKeyhole,
  Mail,
  Phone,
  UserRound,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { AuthButton, AuthField, AuthInput, PasswordInput } from '@/components/ui/auth-controls';
import { isValidEmail, isValidPhone, normalizePhone } from '@/validations/auth.validation';
<<<<<<< HEAD
const clientInputClass =
  '!h-11 !rounded-[12px] !border-[#e2e8f0] !bg-white !px-4 !text-[16px] focus:!border-electric focus:!ring-2 focus:!ring-electric/15';
const clientButtonClass =
  '!h-11 !rounded-[12px] !px-6 !text-[14px] !font-semibold';
=======
import { fieldInputClass, registerPrimaryButtonClass } from './constants';
import type { ClientRole } from '@/types/auth';
>>>>>>> f356c5b95d0c72caff868235eca36efbc595fb0d

export function ClientRegisterForm({ role = 'USER' }: { role?: ClientRole }) {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agreedTerms, setAgreedTerms] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function clearFieldError(field: string) {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }

  function validateClientFields(): boolean {
    const errors: Record<string, string> = {};
    if (username.trim().length < 3) {
      errors.username = 'Username minimal 3 karakter.';
    }
    if (!isValidPhone(phone)) {
      errors.phone = 'Nomor ponsel harus 8-15 digit angka.';
    }
    if (!isValidEmail(email.trim().toLowerCase())) {
      errors.email = 'Format alamat email tidak valid.';
    }
    if (password.length < 6) {
      errors.password = 'Kata sandi minimal 6 karakter.';
    }
    if (confirmPassword !== password) {
      errors.confirmPassword = 'Konfirmasi kata sandi tidak cocok.';
    }
<<<<<<< HEAD
    if (!agreedTerms) {
      errors.agreedTerms = 'Anda harus menyetujui Syarat dan Ketentuan EOHub.';
=======
    if (role === 'CLIENT_CORPORATE' && companyName.trim().length < 2) {
      errors.corporateOrganizationName = 'Nama perusahaan minimal 2 karakter.';
>>>>>>> f356c5b95d0c72caff868235eca36efbc595fb0d
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    if (!validateClientFields()) return;

    setLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: username.trim(),
          email: email.trim().toLowerCase(),
          phone: normalizePhone(phone),
          password,
          confirmPassword,
<<<<<<< HEAD
          role: 'USER',
          agreedToTerms: agreedTerms,
=======
          role,
          ...(role === 'CLIENT_CORPORATE' ? { corporateOrganizationName: companyName.trim() } : {}),
>>>>>>> f356c5b95d0c72caff868235eca36efbc595fb0d
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.ok) {
        if (data.fieldErrors) setFieldErrors(data.fieldErrors);
        setFormError(data.error ?? 'Registrasi gagal.');
        return;
      }

      const next = new URLSearchParams(window.location.search).get('next');
      router.push(next?.startsWith('/') && !next.startsWith('//') ? next : data.redirectTo);
      router.refresh();
    } catch {
      setFormError('Gagal terhubung ke server.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="grid gap-2"
    >
      {formError && (
        <p
          role="alert"
          className="flex items-start gap-2 rounded-[8px] border border-red-200 bg-red-50 px-3 py-2.5 text-[11px] leading-relaxed text-red-700"
        >
          <AlertCircle size={16} className="mt-0.5 shrink-0 text-red-600" aria-hidden="true" />
          {formError}
        </p>
      )}

      <AuthField label="Nama Lengkap *" htmlFor="register-username">
        <div className="relative">
          <UserRound
            size={18}
            aria-hidden="true"
            className="pointer-events-none absolute left-4 top-1/2 z-10 -translate-y-1/2 text-muted"
          />
          <AuthInput
            id="register-username"
            type="text"
            name="username"
            required
            minLength={3}
            autoComplete="username"
            value={username}
            onChange={(e) => {
              setUsername(e.target.value);
              clearFieldError('username');
            }}
            placeholder="Masukkan nama lengkap Anda"
            aria-invalid={Boolean(fieldErrors.username)}
            className={`!pl-12 ${clientInputClass} ${
              fieldErrors.username ? '!border-red-400 !bg-red-50/40' : ''
            }`}
          />
        </div>
        {fieldErrors.username && (
          <p className="text-[11px] font-medium text-red-600">{fieldErrors.username}</p>
        )}
      </AuthField>

      <AuthField label="Email *" htmlFor="register-email">
        <div className="relative">
          <Mail
            size={18}
            aria-hidden="true"
            className="pointer-events-none absolute left-4 top-1/2 z-10 -translate-y-1/2 text-muted"
          />
          <AuthInput
            id="register-email"
            type="email"
            name="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              clearFieldError('email');
            }}
            placeholder="nama@email.com"
            aria-invalid={Boolean(fieldErrors.email)}
            className={`!pl-12 ${clientInputClass} ${
              fieldErrors.email ? '!border-red-400 !bg-red-50/40' : ''
            }`}
          />
        </div>
        {fieldErrors.email && (
          <p className="text-[11px] font-medium text-red-600">{fieldErrors.email}</p>
        )}
      </AuthField>

      <AuthField label="Nomor WhatsApp *" htmlFor="register-phone">
        <div className="relative">
          <Phone
            size={18}
            aria-hidden="true"
            className="pointer-events-none absolute left-4 top-1/2 z-10 -translate-y-1/2 text-muted"
          />
          <AuthInput
            id="register-phone"
            type="tel"
            name="phone"
            inputMode="tel"
            required
            autoComplete="tel"
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value);
              clearFieldError('phone');
            }}
            placeholder="+62 8xx xxxx xxxx"
            aria-invalid={Boolean(fieldErrors.phone)}
            className={`!pl-12 ${clientInputClass} ${
              fieldErrors.phone ? '!border-red-400 !bg-red-50/40' : ''
            }`}
          />
<<<<<<< HEAD
        </div>
        {fieldErrors.phone && (
          <p className="text-[11px] font-medium text-red-600">{fieldErrors.phone}</p>
=======
          {fieldErrors.phone && (
            <p className="text-[11px] font-medium text-red-600">{fieldErrors.phone}</p>
          )}
        </AuthField>
      </div>

      {role === 'CLIENT_CORPORATE' && (
        <AuthField label="Nama Perusahaan *" htmlFor="register-company-name">
          <AuthInput
            id="register-company-name"
            type="text"
            name="corporateOrganizationName"
            required
            minLength={2}
            maxLength={120}
            value={companyName}
            onChange={(event) => {
              setCompanyName(event.target.value);
              clearFieldError('corporateOrganizationName');
            }}
            placeholder="contoh: PT Example Indonesia"
            aria-invalid={Boolean(fieldErrors.corporateOrganizationName)}
            className={fieldInputClass(fieldErrors.corporateOrganizationName)}
          />
          {fieldErrors.corporateOrganizationName && (
            <p className="text-[11px] font-medium text-red-600">{fieldErrors.corporateOrganizationName}</p>
          )}
        </AuthField>
      )}

      <AuthField label="Alamat Email *" htmlFor="register-email">
        <AuthInput
          id="register-email"
          type="email"
          name="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            clearFieldError('email');
          }}
          placeholder="nama@email.com"
          aria-invalid={Boolean(fieldErrors.email)}
          className={fieldInputClass(fieldErrors.email)}
        />
        {fieldErrors.email && (
          <p className="text-[11px] font-medium text-red-600">{fieldErrors.email}</p>
>>>>>>> f356c5b95d0c72caff868235eca36efbc595fb0d
        )}
      </AuthField>

      <div className="grid gap-2">
        <div>
          <PasswordInput
            label="Kata Sandi *"
            leadingIcon={<LockKeyhole size={18} aria-hidden="true" />}
            aria-invalid={Boolean(fieldErrors.password)}
            value={password}
            onChange={(val) => {
              setPassword(val);
              clearFieldError('password');
            }}
            placeholder="Minimal 6 karakter"
            autoComplete="new-password"
            required
            className={`!pl-12 ${clientInputClass} ${
              fieldErrors.password ? '!border-red-400 !bg-red-50/40' : ''
            }`}
          />
          {fieldErrors.password && (
            <p className="mt-1.5 text-[11px] font-medium text-red-600">{fieldErrors.password}</p>
          )}
        </div>

        <div>
          <PasswordInput
            label="Konfirmasi Kata Sandi *"
            leadingIcon={<LockKeyhole size={18} aria-hidden="true" />}
            aria-invalid={Boolean(fieldErrors.confirmPassword)}
            value={confirmPassword}
            onChange={(val) => {
              setConfirmPassword(val);
              clearFieldError('confirmPassword');
            }}
            placeholder="Ulangi kata sandi"
            autoComplete="new-password"
            required
            className={`!pl-12 ${clientInputClass} ${
              fieldErrors.confirmPassword ? '!border-red-400 !bg-red-50/40' : ''
            }`}
          />
          {fieldErrors.confirmPassword && (
            <p className="mt-1.5 text-[11px] font-medium text-red-600">
              {fieldErrors.confirmPassword}
            </p>
          )}
        </div>
      </div>

      <label className="flex cursor-pointer items-start gap-3 text-[12px] leading-[1.6] text-muted">
        <input
          type="checkbox"
          checked={agreedTerms}
          onChange={(event) => {
            setAgreedTerms(event.target.checked);
            clearFieldError('agreedTerms');
          }}
          className="mt-0.5 size-4 shrink-0 rounded border-[#c5c6ce] accent-electric"
        />
        <span>
          Saya menyetujui <span className="font-semibold text-electric">Syarat dan Ketentuan</span> EOHub.
        </span>
      </label>
      {fieldErrors.agreedTerms && (
        <p className="-mt-3 text-[11px] font-medium text-red-600">
          {fieldErrors.agreedTerms}
        </p>
      )}

      <div className="pt-1">
        <AuthButton
          type="submit"
          disabled={loading}
          className={`${clientButtonClass} !bg-navy hover:!bg-[#14213d]`}
        >
          {loading ? 'Memproses...' : 'Buat Akun EOHub'}
          <ArrowRight size={16} aria-hidden="true" />
        </AuthButton>
      </div>
    </form>
  );
}
