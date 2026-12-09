'use client';

import { ArrowLeft, ArrowRight } from 'lucide-react';
import { AuthButton } from '@/components/ui/auth-controls';
import {
  formatPhoneWith62,
  registerButtonClass,
  registerPrimaryButtonClass,
} from '../constants';
import type { AccountStepValues } from './AccountStep';
import type { BusinessStepValues } from './BusinessStep';
import type { PricingStepValues } from './PricingStep';

interface SummaryStepProps {
  roleLabel: string;
  account: AccountStepValues;
  business: BusinessStepValues;
  showVendorServices: boolean;
  pricing: PricingStepValues;
  agreedToTerms: boolean;
  hasOpenedTerms: boolean;
  marketingOptIn: boolean;
  fieldErrors: Record<string, string>;
  loading: boolean;
  onAgreedToTermsChange: (agreed: boolean) => void;
  onOpenTerms: () => void;
  onMarketingOptInChange: (checked: boolean) => void;
  onEditStep: (step: 1 | 2 | 3) => void;
  onBack: () => void;
}

export function SummaryStep({
  roleLabel,
  account,
  business,
  showVendorServices,
  pricing,
  agreedToTerms,
  hasOpenedTerms,
  marketingOptIn,
  fieldErrors,
  loading,
  onAgreedToTermsChange,
  onOpenTerms,
  onMarketingOptInChange,
  onEditStep,
  onBack,
}: SummaryStepProps) {
  const effectiveBizPhone = account.useSamePhone ? account.phone : account.businessPhone;
  const displayCategory =
    business.businessCategory === 'Lainnya' && business.customCategory.trim()
      ? `Lainnya (${business.customCategory.trim()})`
      : business.businessCategory;

  function handleTermsCheckboxClick() {
    if (!hasOpenedTerms) {
      onOpenTerms();
      return;
    }
    onAgreedToTermsChange(!agreedToTerms);
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-[13px] font-semibold text-navy">Tinjau pendaftaran {roleLabel}</h2>
        <p className="mt-0.5 text-[11px] leading-[1.5] text-[#4c4c4c]">
          Pastikan data sudah benar sebelum dikirim.
        </p>
      </div>

      <div className="divide-y divide-line rounded-[14px] border border-line bg-white p-4 text-[12px]">
        <div className="space-y-1 pb-3">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-navy">1. Tentang Akun</h3>
            <button
              type="button"
              onClick={() => onEditStep(1)}
              className="font-semibold text-electric hover:underline"
            >
              Edit
            </button>
          </div>
          <p>
            <span className="text-muted">Nama Anda:</span> {account.username}
          </p>
          <p>
            <span className="text-muted">Nomor Ponsel:</span> {formatPhoneWith62(account.phone)}
          </p>
          <p>
            <span className="text-muted">Telepon Perusahaan:</span>{' '}
            {effectiveBizPhone ? formatPhoneWith62(effectiveBizPhone) : '-'}
          </p>
          <p>
            <span className="text-muted">Email:</span> {account.email}
          </p>
        </div>

        <div className="space-y-1 py-3">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-navy">2. Tentang Bisnis</h3>
            <button
              type="button"
              onClick={() => onEditStep(2)}
              className="font-semibold text-electric hover:underline"
            >
              Edit
            </button>
          </div>
          <p>
            <span className="text-muted">Kategori Utama:</span> {displayCategory}
          </p>
          {showVendorServices && (
            <p>
              <span className="text-muted">Cakupan usaha:</span>{' '}
              {business.includedServices.length ? business.includedServices.join(', ') : '-'}
            </p>
          )}
          <p>
            <span className="text-muted">Nama Bisnis:</span> {business.businessName}
          </p>
          <p>
            <span className="text-muted">Daerah usaha:</span>{' '}
            {[business.district, business.regency, business.province].filter(Boolean).join(', ')}
            {business.postalCode ? ` (${business.postalCode})` : ''}
          </p>
          <p>
            <span className="text-muted">Alamat Kantor:</span> {business.businessAddress || '-'}
          </p>
          <p>
            <span className="text-muted">Situs:</span> {business.website || '-'}
          </p>
        </div>

        <div className="space-y-1 pt-3">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-navy">3. Rentang Harga &amp; Sumber</h3>
            <button
              type="button"
              onClick={() => onEditStep(3)}
              className="font-semibold text-electric hover:underline"
            >
              Edit
            </button>
          </div>
          <p>
            <span className="text-muted">Rentang Harga:</span> {pricing.priceRange}
          </p>
          <p>
            <span className="text-muted">Mengetahui EOHub dari:</span> {pricing.referralSource}
            {pricing.referralDetail ? ` (${pricing.referralDetail})` : ''}
          </p>
        </div>
      </div>

      {/* Syarat & Ketentuan + Newsletter Opt-in */}
      <div className="space-y-3 rounded-[12px] border border-line bg-canvas/70 p-3.5 text-[12px] text-muted">
        <div className="flex items-start gap-2.5">
          <input
            id="eohub-terms-checkbox"
            type="checkbox"
            checked={agreedToTerms}
            onChange={handleTermsCheckboxClick}
            className="mt-0.5 size-4 shrink-0 cursor-pointer accent-electric"
          />
          <span className="leading-relaxed">
            <label htmlFor="eohub-terms-checkbox" className="cursor-pointer">
              Saya telah membaca dan menyetujui{' '}
            </label>
            <button
              type="button"
              onClick={onOpenTerms}
              className="font-semibold text-electric hover:underline"
            >
              Syarat dan Ketentuan
            </button>{' '}
            mitra EOHub. *
          </span>
        </div>
        {fieldErrors.agreedToTerms && (
          <p className="text-[11px] font-medium text-red-600">{fieldErrors.agreedToTerms}</p>
        )}

        <label className="flex cursor-pointer items-start gap-2.5">
          <input
            type="checkbox"
            checked={marketingOptIn}
            onChange={(e) => onMarketingOptInChange(e.target.checked)}
            className="mt-0.5 size-4 shrink-0 accent-electric"
          />
          <span>Saya ingin menerima informasi kemitraan dan pembaruan dari EOHub.</span>
        </label>
      </div>

      <div className="grid grid-cols-2 gap-3 pt-1">
        <AuthButton
          type="button"
          variant="outline"
          onClick={onBack}
          className={registerButtonClass}
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Sebelumnya
        </AuthButton>
        <AuthButton type="submit" disabled={loading} className={registerPrimaryButtonClass}>
          {loading ? 'Mendaftarkan...' : 'Daftarkan Saya!'}
          <ArrowRight size={16} aria-hidden="true" />
        </AuthButton>
      </div>
    </div>
  );
}
