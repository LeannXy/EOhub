'use client';

import { ArrowLeft, ArrowRight } from 'lucide-react';
import { AuthButton, AuthField, AuthInput } from '@/components/ui/auth-controls';
import { BUSINESS_CATEGORIES, fieldInputClass, selectInputClass } from '../constants';

export interface BusinessStepValues {
  businessCategory: string;
  customCategory: string;
  businessName: string;
  country: string;
  city: string;
  postalCode: string;
  businessAddress: string;
  website: string;
  dataCollectionConsent: boolean;
}

interface BusinessStepProps {
  values: BusinessStepValues;
  fieldErrors: Record<string, string>;
  onChange: <K extends keyof BusinessStepValues>(key: K, value: BusinessStepValues[K]) => void;
  onBack: () => void;
  onNext: () => void;
}

export function BusinessStep({
  values,
  fieldErrors,
  onChange,
  onBack,
  onNext,
}: BusinessStepProps) {
  return (
    <div className="space-y-4">
      <div className="rounded-[12px] border border-line bg-canvas px-4 py-3 text-center text-[12px] text-muted">
        <p className="font-semibold text-navy">Profil &amp; Lokasi Bisnis</p>
        <p className="mt-0.5">
          Lengkapi informasi usaha Anda agar klien dapat menemukan layanan Anda dengan tepat.
        </p>
      </div>

      <AuthField label="Kategori Bisnis *">
        <select
          name="businessCategory"
          value={values.businessCategory}
          onChange={(e) => {
            const next = e.target.value;
            onChange('businessCategory', next);
            if (next !== 'Lainnya') {
              onChange('customCategory', '');
            }
          }}
          aria-invalid={Boolean(fieldErrors.businessCategory)}
          className={selectInputClass(fieldErrors.businessCategory)}
        >
          <option value="">Silakan pilih kategori</option>
          {BUSINESS_CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
        {fieldErrors.businessCategory && (
          <p className="text-[11px] font-medium text-red-600">{fieldErrors.businessCategory}</p>
        )}
      </AuthField>

      {values.businessCategory === 'Lainnya' && (
        <AuthField label="Nama Kategori Lainnya *">
          <AuthInput
            type="text"
            name="customCategory"
            required
            value={values.customCategory}
            onChange={(e) => onChange('customCategory', e.target.value)}
            placeholder="Contoh: Photobooth, Penyewaan Tenda, Florist Khusus"
            aria-invalid={Boolean(fieldErrors.customCategory)}
            className={fieldInputClass(fieldErrors.customCategory)}
          />
          <p className="text-[11px] text-muted">
            Di halaman web, usaha Anda akan masuk pada bagian kategori <strong>Lainnya</strong>{' '}
            dengan nama kategori ini.
          </p>
          {fieldErrors.customCategory && (
            <p className="text-[11px] font-medium text-red-600">{fieldErrors.customCategory}</p>
          )}
        </AuthField>
      )}

      <AuthField label="Nama Bisnis *">
        <AuthInput
          type="text"
          name="businessName"
          required
          autoComplete="organization"
          value={values.businessName}
          onChange={(e) => onChange('businessName', e.target.value)}
          placeholder="Contoh: Royal Event & Catering"
          aria-invalid={Boolean(fieldErrors.businessName)}
          className={fieldInputClass(fieldErrors.businessName)}
        />
        {fieldErrors.businessName && (
          <p className="text-[11px] font-medium text-red-600">{fieldErrors.businessName}</p>
        )}
      </AuthField>

      <div className="grid gap-4 sm:grid-cols-2">
        <AuthField label="Negara *">
          <select
            name="country"
            value={values.country}
            onChange={(e) => onChange('country', e.target.value)}
            className={selectInputClass()}
          >
            <option value="Indonesia">Indonesia</option>
            <option value="Singapura">Singapura</option>
            <option value="Malaysia">Malaysia</option>
          </select>
        </AuthField>

        <AuthField label="Daerah / Kota *">
          <AuthInput
            type="text"
            name="city"
            required
            autoComplete="address-level2"
            value={values.city}
            onChange={(e) => onChange('city', e.target.value)}
            placeholder="Contoh: Jakarta Selatan / Bandung"
            aria-invalid={Boolean(fieldErrors.city)}
            className={fieldInputClass(fieldErrors.city)}
          />
          {fieldErrors.city && (
            <p className="text-[11px] font-medium text-red-600">{fieldErrors.city}</p>
          )}
        </AuthField>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <AuthField label="Kode Pos">
          <AuthInput
            type="text"
            name="postalCode"
            inputMode="numeric"
            maxLength={10}
            autoComplete="postal-code"
            value={values.postalCode}
            onChange={(e) => onChange('postalCode', e.target.value.replace(/\D/g, ''))}
            placeholder="Contoh: 12190"
            aria-invalid={Boolean(fieldErrors.postalCode)}
            className={fieldInputClass(fieldErrors.postalCode)}
          />
          {fieldErrors.postalCode && (
            <p className="text-[11px] font-medium text-red-600">{fieldErrors.postalCode}</p>
          )}
        </AuthField>

        <AuthField label="Situs (Opsional)">
          <AuthInput
            type="url"
            name="website"
            autoComplete="url"
            value={values.website}
            onChange={(e) => onChange('website', e.target.value)}
            placeholder="https://www.bisnisanda.com"
            aria-invalid={Boolean(fieldErrors.website)}
            className={fieldInputClass(fieldErrors.website)}
          />
          {fieldErrors.website && (
            <p className="text-[11px] font-medium text-red-600">{fieldErrors.website}</p>
          )}
        </AuthField>
      </div>

      <AuthField label="Alamat Kantor">
        <textarea
          name="businessAddress"
          rows={2}
          autoComplete="street-address"
          value={values.businessAddress}
          onChange={(e) => onChange('businessAddress', e.target.value)}
          placeholder="Contoh: Jl. Jenderal Sudirman Kav. 10, Jakarta"
          className="w-full resize-y rounded-[12px] border border-[#cfd5df] bg-white px-4 py-3 text-[13px] text-navy outline-none transition placeholder:text-[#9aa1ad] focus:border-electric focus:ring-2 focus:ring-electric/15"
        />
      </AuthField>

      <div className="space-y-2 rounded-[12px] border border-line bg-canvas/70 p-3.5 text-[12px] text-muted">
        <label className="flex cursor-pointer items-start gap-2.5">
          <input
            type="checkbox"
            checked={values.dataCollectionConsent}
            onChange={(e) => onChange('dataCollectionConsent', e.target.checked)}
            className="mt-0.5 size-4 shrink-0 accent-electric"
          />
          <span>
            Saya menyetujui pengumpulan dan pemrosesan data akun serta profil bisnis yang telah
            diinput untuk keperluan verifikasi di EOHub. *
          </span>
        </label>
        {fieldErrors.dataCollectionConsent && (
          <p className="text-[11px] font-medium text-red-600">
            {fieldErrors.dataCollectionConsent}
          </p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3 pt-2">
        <AuthButton type="button" variant="outline" onClick={onBack}>
          <ArrowLeft size={16} aria-hidden="true" />
          Sebelumnya
        </AuthButton>
        <AuthButton type="button" onClick={onNext}>
          Lanjut ke Rentang Harga
          <ArrowRight size={16} aria-hidden="true" />
        </AuthButton>
      </div>
    </div>
  );
}
