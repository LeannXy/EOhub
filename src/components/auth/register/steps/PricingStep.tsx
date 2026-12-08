'use client';

import { ArrowLeft, ArrowRight } from 'lucide-react';
import { AuthButton, AuthInput, AuthSelect } from '@/components/ui/auth-controls';
import {
  AD_OPTIONS,
  PRICE_RANGES,
  REFERRAL_SOURCES,
  SOCIAL_MEDIA_OPTIONS,
  registerButtonClass,
  registerPrimaryButtonClass,
  selectInputClass,
} from '../constants';

export interface PricingStepValues {
  priceRange: string;
  referralSource: string;
  referralDetail: string;
}

interface PricingStepProps {
  values: PricingStepValues;
  fieldErrors: Record<string, string>;
  onChange: <K extends keyof PricingStepValues>(key: K, value: PricingStepValues[K]) => void;
  onBack: () => void;
  onNext: () => void;
}

export function PricingStep({
  values,
  fieldErrors,
  onChange,
  onBack,
  onNext,
}: PricingStepProps) {
  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-[13px] font-semibold text-navy">Harga dan sumber informasi</h2>
        <p className="mt-0.5 text-[11px] leading-[1.5] text-[#4c4c4c]">
          Survei singkat ini membantu EOHub mencocokkan layanan Anda dengan anggaran klien.
        </p>
      </div>

      {/* Pertanyaan 1: Rentang Harga */}
      <fieldset className="space-y-2.5">
        <legend className="text-[12px] font-semibold text-navy">
          Berapa rentang harga untuk layanan utama Anda? *
        </legend>
        <div className="grid gap-2">
          {PRICE_RANGES.map((option) => {
            const selected = values.priceRange === option;
            return (
              <label
                key={option}
                className={`flex cursor-pointer items-center gap-3 rounded-[12px] border px-4 py-3 text-[13px] transition ${
                  selected
                    ? 'border-electric bg-[#edf3ff] font-medium text-navy'
                    : 'border-line bg-white text-muted hover:border-[#abb4c2]'
                }`}
              >
                <input
                  type="radio"
                  name="priceRange"
                  value={option}
                  checked={selected}
                  onChange={(e) => onChange('priceRange', e.target.value)}
                  className="size-4 accent-electric"
                />
                <span>{option}</span>
              </label>
            );
          })}
        </div>
        {fieldErrors.priceRange && (
          <p className="text-[11px] font-medium text-red-600">{fieldErrors.priceRange}</p>
        )}
      </fieldset>

      {/* Pertanyaan 2: Dari mana Anda tahu EOHub? */}
      <fieldset className="space-y-2.5 border-t border-line pt-4">
        <legend className="text-[12px] font-semibold text-navy">
          Dari mana Anda tahu soal EOHub? *
        </legend>
        <div className="grid gap-2">
          {REFERRAL_SOURCES.map((option) => {
            const selected = values.referralSource === option;
            return (
              <div key={option} className="space-y-2">
                <label
                  className={`flex cursor-pointer items-center gap-3 rounded-[12px] border px-4 py-2.5 text-[13px] transition ${
                    selected
                      ? 'border-electric bg-[#edf3ff] font-medium text-navy'
                      : 'border-line bg-white text-muted hover:border-[#abb4c2]'
                  }`}
                >
                  <input
                    type="radio"
                    name="referralSource"
                    value={option}
                    checked={selected}
                    onChange={(e) => {
                      onChange('referralSource', e.target.value);
                      onChange('referralDetail', '');
                    }}
                    className="size-4 accent-electric"
                  />
                  <span>{option}</span>
                </label>

                {selected && option === 'Dari media sosial kami' && (
                  <div className="ml-7 grid gap-1.5">
                    <label
                      htmlFor="register-social-media"
                      className="text-[11px] font-medium text-navy"
                    >
                      Media sosial
                    </label>
                    <AuthSelect
                      id="register-social-media"
                      value={values.referralDetail}
                      onChange={(e) => onChange('referralDetail', e.target.value)}
                      className={selectInputClass()}
                    >
                      <option value="">Pilih media sosial</option>
                      {SOCIAL_MEDIA_OPTIONS.map((sm) => (
                        <option key={sm} value={sm}>
                          {sm}
                        </option>
                      ))}
                    </AuthSelect>
                  </div>
                )}

                {selected && option === 'Melalui iklan atau promosi kami' && (
                  <div className="ml-7 grid gap-1.5">
                    <label
                      htmlFor="register-ad-channel"
                      className="text-[11px] font-medium text-navy"
                    >
                      Kanal iklan
                    </label>
                    <AuthSelect
                      id="register-ad-channel"
                      value={values.referralDetail}
                      onChange={(e) => onChange('referralDetail', e.target.value)}
                      className={selectInputClass()}
                    >
                      <option value="">Pilih kanal iklan</option>
                      {AD_OPTIONS.map((ad) => (
                        <option key={ad} value={ad}>
                          {ad}
                        </option>
                      ))}
                    </AuthSelect>
                  </div>
                )}

                {selected && option === 'Lainnya' && (
                  <AuthInput
                    type="text"
                    value={values.referralDetail}
                    onChange={(e) => onChange('referralDetail', e.target.value)}
                    placeholder="Mohon diperinci"
                  />
                )}
              </div>
            );
          })}
        </div>
        {fieldErrors.referralSource && (
          <p className="text-[11px] font-medium text-red-600">{fieldErrors.referralSource}</p>
        )}
      </fieldset>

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
          Tinjau Ringkasan
          <ArrowRight size={16} aria-hidden="true" />
        </AuthButton>
      </div>
    </div>
  );
}
