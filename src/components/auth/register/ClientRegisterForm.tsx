'use client';

import { AlertCircle, ArrowRight } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { AuthButton, AuthField, AuthInput, PasswordInput } from '@/components/ui/auth-controls';
import { isValidEmail, isValidPhone, normalizePhone } from '@/validations/auth.validation';
import { fieldInputClass, registerPrimaryButtonClass } from './constants';
import type { ClientRole } from '@/types/auth';

export function ClientRegisterForm({ role = 'USER' }: { role?: ClientRole }) {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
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
    if (role === 'CLIENT_CORPORATE' && companyName.trim().length < 2) {
      errors.corporateOrganizationName = 'Nama perusahaan minimal 2 karakter.';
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
          role,
          ...(role === 'CLIENT_CORPORATE' ? { corporateOrganizationName: companyName.trim() } : {}),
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
      className="grid gap-[10px]"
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

      <div className="grid gap-[10px] lg:grid-cols-2">
        <AuthField label="Username *" htmlFor="register-username">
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
            placeholder="contoh: budi_eo"
            aria-invalid={Boolean(fieldErrors.username)}
            className={fieldInputClass(fieldErrors.username)}
          />
          {fieldErrors.username && (
            <p className="text-[11px] font-medium text-red-600">{fieldErrors.username}</p>
          )}
        </AuthField>

        <AuthField label="Nomor Ponsel / WhatsApp *" htmlFor="register-phone">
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
            placeholder="081234567890"
            aria-invalid={Boolean(fieldErrors.phone)}
            className={fieldInputClass(fieldErrors.phone)}
          />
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
        )}
      </AuthField>

      <div className="grid gap-[10px] lg:grid-cols-2">
        <div>
          <PasswordInput
            label="Kata Sandi *"
            aria-invalid={Boolean(fieldErrors.password)}
            value={password}
            onChange={(val) => {
              setPassword(val);
              clearFieldError('password');
            }}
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
            value={confirmPassword}
            onChange={(val) => {
              setConfirmPassword(val);
              clearFieldError('confirmPassword');
            }}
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
        <AuthButton type="submit" disabled={loading} className={registerPrimaryButtonClass}>
          {loading ? 'Memproses...' : 'Daftar sebagai Client'}
          <ArrowRight size={16} aria-hidden="true" />
        </AuthButton>
      </div>
    </form>
  );
}
