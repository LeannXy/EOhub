'use client';

import { AlertCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { buildOtpVerificationUrl } from '@/lib/auth/otp-navigation';
import {
  isValidEmail,
  isValidPhone,
  isValidWebsiteUrl,
  normalizeWebsiteUrl,
} from '@/validations/auth.validation';
import {
  BUSINESS_STEP_LABELS,
  formatPhoneWith62,
} from './constants';
import { TermsDialog } from './TermsDialog';
import { AccountStep, type AccountStepValues } from './steps/AccountStep';
import { BusinessStep, type BusinessStepValues } from './steps/BusinessStep';
import { PricingStep, type PricingStepValues } from './steps/PricingStep';
import { SummaryStep } from './steps/SummaryStep';

const POSTAL_CODE_REGEX = /^[0-9]{4,10}$/;

export function BusinessRegisterForm({ role }: { role: 'PARTNER' | 'VENDOR' }) {
  const router = useRouter();
  const roleLabel = role === 'PARTNER' ? 'Partner' : 'Vendor';

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [account, setAccount] = useState<AccountStepValues>({
    username: '',
    phone: '',
    businessPhone: '',
    useSamePhone: false,
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [business, setBusiness] = useState<BusinessStepValues>({
    businessCategory: '',
    customCategory: '',
    includedServices: [],
    businessName: '',
    provinceCode: '',
    province: '',
    regencyCode: '',
    regency: '',
    districtCode: '',
    district: '',
    postalCode: '',
    businessAddress: '',
    website: '',
    dataCollectionConsent: false,
  });
  const [pricing, setPricing] = useState<PricingStepValues>({
    priceRange: '',
    referralSource: '',
    referralDetail: '',
  });
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [hasOpenedTerms, setHasOpenedTerms] = useState(false);
  const [termsOpen, setTermsOpen] = useState(false);
  const [marketingOptIn, setMarketingOptIn] = useState(true);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function clearError(key: string) {
    setFormError(null);
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }

  function updateAccount<K extends keyof AccountStepValues>(key: K, value: AccountStepValues[K]) {
    setAccount((prev) => ({ ...prev, [key]: value }));
    clearError(key);
    if (key === 'useSamePhone' && value === true) {
      clearError('businessPhone');
    }
  }

  function updateBusiness<K extends keyof BusinessStepValues>(
    key: K,
    value: BusinessStepValues[K]
  ) {
    setBusiness((prev) => ({ ...prev, [key]: value }));
    clearError(key);
  }

  function updatePricing<K extends keyof PricingStepValues>(key: K, value: PricingStepValues[K]) {
    setPricing((prev) => ({ ...prev, [key]: value }));
    clearError(key);
  }

  function openTermsModal() {
    setHasOpenedTerms(true);
    setTermsOpen(true);
    clearError('agreedToTerms');
  }

  function validateStep1(): boolean {
    const errors: Record<string, string> = {};
    if (account.username.trim().length < 3) {
      errors.username = 'Nama Anda minimal 3 karakter.';
    }
    if (!isValidPhone(formatPhoneWith62(account.phone))) {
      errors.phone = 'Nomor ponsel harus 8-15 digit angka.';
    }
    const bizPhone = account.useSamePhone ? account.phone : account.businessPhone;
    if (bizPhone.trim() && !isValidPhone(formatPhoneWith62(bizPhone))) {
      errors.businessPhone = 'Nomor telepon perusahaan harus 8-15 digit angka.';
    }
    if (!isValidEmail(account.email.trim().toLowerCase())) {
      errors.email = 'Format alamat email tidak valid.';
    }
    if (account.password.length < 6) {
      errors.password = 'Kata sandi minimal 6 karakter.';
    }
    if (account.confirmPassword !== account.password) {
      errors.confirmPassword = 'Konfirmasi kata sandi tidak cocok.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  function validateStep2(): boolean {
    const errors: Record<string, string> = {};
    if (!business.businessCategory) {
      errors.businessCategory = 'Kategori utama wajib dipilih.';
    } else if (business.businessCategory === 'Lainnya' && business.customCategory.trim().length < 2) {
      errors.customCategory = 'Mohon tuliskan nama kategori bisnis Anda.';
    }
    if (role === 'VENDOR' && business.includedServices.length === 0) {
      errors.includedServices = 'Pilih setidaknya satu layanan yang tersedia dalam usaha Anda.';
    }
    if (business.businessName.trim().length < 2) {
      errors.businessName = 'Nama bisnis minimal 2 karakter.';
    }
    if (!business.province || !business.regency) {
      errors.district = 'Pilih kecamatan atau kabupaten/kota agar provinsi terisi otomatis.';
    }
    if (business.postalCode.trim() && !POSTAL_CODE_REGEX.test(business.postalCode.trim())) {
      errors.postalCode = 'Kode pos harus 4-10 digit angka.';
    }
    if (business.website.trim() && !isValidWebsiteUrl(business.website)) {
      errors.website = 'Format situs tidak valid (contoh: https://bisnisanda.com).';
    }
    if (!business.dataCollectionConsent) {
      errors.dataCollectionConsent =
        'Harap centang persetujuan pengumpulan data terlebih dahulu.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  function validateStep3(): boolean {
    const errors: Record<string, string> = {};
    if (!pricing.priceRange) {
      errors.priceRange = 'Silakan pilih rentang harga layanan Anda.';
    }
    if (!pricing.referralSource) {
      errors.referralSource = 'Silakan pilih dari mana Anda mengetahui EOHub.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    if (!validateStep1()) {
      setStep(1);
      return;
    }
    if (!validateStep2()) {
      setStep(2);
      return;
    }
    if (!validateStep3()) {
      setStep(3);
      return;
    }
    if (!agreedToTerms) {
      setFieldErrors({ agreedToTerms: 'Harap baca dan setujui Syarat dan Ketentuan.' });
      return;
    }

    setLoading(true);
    try {
      const normalizedPhone = formatPhoneWith62(account.phone);
      const rawBizPhone = account.useSamePhone ? account.phone : account.businessPhone;
      const normalizedBizPhone = rawBizPhone.trim()
        ? formatPhoneWith62(rawBizPhone)
        : undefined;

      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: account.username.trim(),
          email: account.email.trim().toLowerCase(),
          phone: normalizedPhone,
          password: account.password,
          confirmPassword: account.confirmPassword,
          role,
          agreedToTerms,
          businessProfile: {
            businessName: business.businessName.trim(),
            businessCategory: business.businessCategory,
            includedServices: role === 'VENDOR' ? business.includedServices : [],
            customCategory:
              business.businessCategory === 'Lainnya'
                ? business.customCategory.trim() || undefined
                : undefined,
            businessPhone: normalizedBizPhone,
            country: 'Indonesia',
            provinceCode: business.provinceCode,
            province: business.province,
            regencyCode: business.regencyCode,
            regency: business.regency,
            districtCode: business.districtCode,
            district: business.district,
            city: business.regency,
            postalCode: business.postalCode.trim() || undefined,
            businessAddress: business.businessAddress.trim() || undefined,
            website: business.website.trim()
              ? normalizeWebsiteUrl(business.website)
              : undefined,
            priceRange: pricing.priceRange,
            referralSource: pricing.referralSource,
            referralDetail: pricing.referralDetail.trim() || undefined,
            dataCollectionConsent: business.dataCollectionConsent,
            marketingOptIn,
          },
        }),
      });

      const data = await res.json();
      if (typeof data.challengeId === 'string') {
        const next = new URLSearchParams(window.location.search).get('next');
        router.push(
          buildOtpVerificationUrl(
            data.challengeId,
            typeof data.emailMasked === 'string' ? data.emailMasked : '',
            next,
            !data.ok,
          ),
        );
        return;
      }
      if (!res.ok || !data.ok) {
        if (data.fieldErrors) {
          setFieldErrors(data.fieldErrors);
        }
        setFormError(data.error ?? 'Registrasi gagal.');
        return;
      }

      router.push(data.redirectTo);
      router.refresh();
    } catch {
      setFormError('Gagal terhubung ke server.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <form onSubmit={handleSubmit} noValidate className="grid gap-4">
        <div className="grid grid-cols-4 gap-1 border-b border-line pb-3">
          {BUSINESS_STEP_LABELS.map((label, idx) => {
            const stepNumber = (idx + 1) as 1 | 2 | 3 | 4;
            const isActive = step === stepNumber;
            const isDone = step > stepNumber;
            return (
              <div key={label} className="min-w-0">
                <button
                  type="button"
                  onClick={() => {
                    if (stepNumber < step) {
                      setFormError(null);
                      setFieldErrors({});
                      setStep(stepNumber);
                    }
                  }}
                  disabled={!isDone && !isActive}
                  aria-current={isActive ? 'step' : undefined}
                  aria-label={`Langkah ${stepNumber}: ${label}`}
                  className={`flex w-full flex-col items-center gap-1 text-[10px] font-medium transition disabled:cursor-default sm:flex-row sm:justify-center sm:text-[11px] ${
                    isActive
                      ? 'text-navy'
                      : isDone
                        ? 'text-electric hover:underline'
                        : 'text-[#777]'
                  }`}
                >
                  <span
                    className={`grid size-5 shrink-0 place-items-center rounded-full text-[10px] ${
                      isActive
                        ? 'bg-navy text-white'
                        : isDone
                          ? 'bg-electric text-white'
                          : 'bg-canvas text-muted'
                    }`}
                  >
                    {stepNumber}
                  </span>
                  <span className="whitespace-nowrap">{label}</span>
                </button>
              </div>
            );
          })}
        </div>

        {formError && (
          <p
            role="alert"
            className="flex items-start gap-2 rounded-[8px] border border-red-200 bg-red-50 px-3 py-2.5 text-[11px] leading-relaxed text-red-700"
          >
            <AlertCircle size={16} className="mt-0.5 shrink-0 text-red-600" aria-hidden="true" />
            {formError}
          </p>
        )}

        {step === 1 && (
          <AccountStep
            values={account}
            fieldErrors={fieldErrors}
            onChange={updateAccount}
            onNext={() => {
              if (validateStep1()) setStep(2);
            }}
          />
        )}

        {step === 2 && (
          <BusinessStep
            values={business}
            fieldErrors={fieldErrors}
            onChange={updateBusiness}
            showVendorServices={role === 'VENDOR'}
            onBack={() => setStep(1)}
            onNext={() => {
              if (validateStep2()) setStep(3);
            }}
          />
        )}

        {step === 3 && (
          <PricingStep
            values={pricing}
            fieldErrors={fieldErrors}
            onChange={updatePricing}
            onBack={() => setStep(2)}
            onNext={() => {
              if (validateStep3()) setStep(4);
            }}
          />
        )}

        {step === 4 && (
          <SummaryStep
            roleLabel={roleLabel}
            account={account}
            business={business}
            showVendorServices={role === 'VENDOR'}
            pricing={pricing}
            agreedToTerms={agreedToTerms}
            hasOpenedTerms={hasOpenedTerms}
            marketingOptIn={marketingOptIn}
            fieldErrors={fieldErrors}
            loading={loading}
            onAgreedToTermsChange={(agreed) => {
              setAgreedToTerms(agreed);
              clearError('agreedToTerms');
            }}
            onOpenTerms={openTermsModal}
            onMarketingOptInChange={setMarketingOptIn}
            onEditStep={(targetStep) => setStep(targetStep)}
            onBack={() => setStep(3)}
          />
        )}
      </form>

      <TermsDialog
        open={termsOpen}
        agreed={agreedToTerms}
        onClose={() => setTermsOpen(false)}
        onAgree={() => {
          setAgreedToTerms(true);
          clearError('agreedToTerms');
        }}
      />
    </>
  );
}
