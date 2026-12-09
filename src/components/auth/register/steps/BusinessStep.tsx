'use client';

import { ArrowLeft, ArrowRight } from 'lucide-react';
import { AuthButton, AuthField, AuthInput, AuthSelect } from '@/components/ui/auth-controls';
import {
  BUSINESS_CATEGORIES,
  fieldInputClass,
  registerPrimaryButtonClass,
  registerButtonClass,
  selectInputClass,
} from '../constants';
import { VENDOR_SERVICE_OPTIONS } from '@/types/vendor-services';
import { LocationFields } from './LocationFields';
import { useRef } from 'react';

export interface BusinessStepValues {
  businessCategory: string;
  customCategory: string;
  includedServices: string[];
  businessName: string;
  provinceCode: string;
  province: string;
  regencyCode: string;
  regency: string;
  districtCode: string;
  district: string;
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
  showVendorServices: boolean;
}

export function BusinessStep({
  values,
  fieldErrors,
  onChange,
  onBack,
  onNext,
  showVendorServices,
}: BusinessStepProps) {
  const selectedServicesRef = useRef<string[]>(values.includedServices);
  const automaticallySelectedRef = useRef<string | null>(null);
  const manuallySelectedRef = useRef<Set<string>>(new Set());
  const manuallyDeselectedRef = useRef<Set<string>>(new Set());

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-[13px] font-semibold text-navy">Profil bisnis</h2>
        <p className="mt-0.5 text-[11px] leading-[1.5] text-[#4c4c4c]">
          Lengkapi informasi usaha Anda agar klien dapat menemukan layanan Anda dengan tepat.
        </p>
      </div>

      <AuthField label="Kategori Utama *" htmlFor="register-business-category">
        <AuthSelect
          id="register-business-category"
          name="businessCategory"
          value={values.businessCategory}
          onChange={(e) => {
            const next = e.target.value;
            let nextServices = [...selectedServicesRef.current];

            if (automaticallySelectedRef.current) {
              const previousAutomatic = automaticallySelectedRef.current;
              if (!manuallySelectedRef.current.has(previousAutomatic)) {
                nextServices = nextServices.filter((service) => service !== previousAutomatic);
              }
            }

            if (
              showVendorServices &&
              VENDOR_SERVICE_OPTIONS.includes(next as (typeof VENDOR_SERVICE_OPTIONS)[number])
            ) {
              if (!manuallyDeselectedRef.current.has(next) && !nextServices.includes(next)) {
                nextServices.push(next);
              }
              automaticallySelectedRef.current = next;
            } else {
              automaticallySelectedRef.current = null;
            }

            selectedServicesRef.current = nextServices;
            onChange('businessCategory', next);
            onChange('includedServices', nextServices);
            if (next !== 'Lainnya') {
              onChange('customCategory', '');
            }
          }}
          aria-invalid={Boolean(fieldErrors.businessCategory)}
          className={selectInputClass(fieldErrors.businessCategory)}
        >
          <option value="">Pilih kategori utama</option>
          {BUSINESS_CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </AuthSelect>
        {fieldErrors.businessCategory && (
          <p className="text-[11px] font-medium text-red-600">{fieldErrors.businessCategory}</p>
        )}
      </AuthField>

      {showVendorServices && (
        <fieldset className="space-y-2 rounded-[10px] border border-line bg-white p-3">
          <legend className="px-1 text-[11px] font-semibold text-navy">
            Cakupan usaha *
          </legend>
          <p className="text-[10px] leading-relaxed text-muted">
            Centang semua layanan yang tersedia dalam usaha Anda.
          </p>
          <div className="grid gap-2 sm:grid-cols-2">
            {VENDOR_SERVICE_OPTIONS.map((service) => (
              <label key={service} className="flex cursor-pointer items-start gap-2 rounded-md bg-canvas/70 px-2.5 py-2 text-[10px] text-navy">
                <input
                  type="checkbox"
                  checked={values.includedServices.includes(service)}
                  onChange={(event) => {
                    const checked = event.target.checked;
                    const next = checked
                      ? [...selectedServicesRef.current, service].filter(
                          (item, index, items) => items.indexOf(item) === index,
                        )
                      : selectedServicesRef.current.filter((item) => item !== service);

                    if (checked) {
                      manuallySelectedRef.current.add(service);
                      manuallyDeselectedRef.current.delete(service);
                    } else {
                      manuallyDeselectedRef.current.add(service);
                      manuallySelectedRef.current.delete(service);
                    }

                    selectedServicesRef.current = next;
                    onChange('includedServices', next);
                  }}
                  className="mt-0.5 size-3.5 shrink-0 accent-electric"
                />
                {service}
              </label>
            ))}
          </div>
          {fieldErrors.includedServices && (
            <p role="alert" className="text-[11px] font-medium text-red-600">
              {fieldErrors.includedServices}
            </p>
          )}
        </fieldset>
      )}

      {values.businessCategory === 'Lainnya' && (
        <AuthField label="Nama Kategori Lainnya *" htmlFor="register-custom-category">
          <AuthInput
            id="register-custom-category"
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

      <AuthField label="Nama Bisnis *" htmlFor="register-business-name">
        <AuthInput
          id="register-business-name"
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

      <LocationFields values={values} fieldErrors={fieldErrors} onChange={onChange} />

      <div className="grid gap-[10px] lg:grid-cols-2">
        <AuthField label="Kode Pos" htmlFor="register-postal-code">
          <AuthInput
            id="register-postal-code"
            type="text"
            name="postalCode"
            inputMode="numeric"
            pattern="[0-9]*"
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

        <AuthField label="Situs (Opsional)" htmlFor="register-website">
          <AuthInput
            id="register-website"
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

      <AuthField label="Alamat Kantor" htmlFor="register-business-address">
        <textarea
          id="register-business-address"
          name="businessAddress"
          rows={2}
          autoComplete="street-address"
          value={values.businessAddress}
          onChange={(e) => onChange('businessAddress', e.target.value)}
          placeholder="Contoh: Jl. Jenderal Sudirman Kav. 10, Jakarta"
          className="w-full resize-y rounded-[4px] border border-[#d4d4d4] bg-white px-3 py-2.5 text-[12px] text-navy outline-none transition placeholder:text-[#9aa1ad] focus:border-[#888] focus:ring-0"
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
        <AuthButton
          type="button"
          variant="outline"
          onClick={onBack}
          className={registerButtonClass}
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Sebelumnya
        </AuthButton>
        <AuthButton type="button" onClick={onNext} className={registerPrimaryButtonClass}>
          Lanjut ke Rentang Harga
          <ArrowRight size={16} aria-hidden="true" />
        </AuthButton>
      </div>
    </div>
  );
}
