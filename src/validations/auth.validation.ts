import {
  LOGIN_PORTALS,
  REGISTERABLE_ROLES,
  type BusinessProfileInput,
  type LoginInput,
  type LoginPortal,
  type RegisterInput,
  type RegisterableRole,
  type UpdateProfileInput,
} from '@/types/auth';
import { VENDOR_SERVICE_OPTIONS } from '@/types/vendor-services';

export interface ValidationResult<T> {
  success: boolean;
  data?: T;
  error?: string;
  fieldErrors?: Record<string, string>;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_REGEX = /^[a-zA-Z0-9._\s-]{3,60}$/;
const PHONE_DIGITS_REGEX = /^\+?[0-9]{8,15}$/;
const POSTAL_CODE_REGEX = /^[0-9]{4,10}$/;

export function normalizePhone(value: string): string {
  return value.trim().replace(/[\s()-]/g, '');
}

export function normalizeWebsiteUrl(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export function isValidWebsiteUrl(value: string): boolean {
  try {
    const parsed = new URL(normalizeWebsiteUrl(value));
    return parsed.hostname.includes('.');
  } catch {
    return false;
  }
}

function isValidSocialUrl(value: string, allowedHosts: readonly string[]): boolean {
  try {
    const url = new URL(normalizeWebsiteUrl(value));
    return (
      (url.protocol === 'https:' || url.protocol === 'http:') &&
      !url.username &&
      !url.password &&
      allowedHosts.some(
        (host) => url.hostname === host || url.hostname.endsWith(`.${host}`),
      )
    );
  } catch {
    return false;
  }
}

export function isValidEmail(value: string): boolean {
  return EMAIL_REGEX.test(value);
}

export function isValidPhone(value: string): boolean {
  return PHONE_DIGITS_REGEX.test(normalizePhone(value));
}

export function validateLoginInput(payload: unknown): ValidationResult<LoginInput> {
  if (!payload || typeof payload !== 'object') {
    return { success: false, error: 'Payload tidak valid.' };
  }

  const raw = payload as Record<string, unknown>;
  const fieldErrors: Record<string, string> = {};

  const rawIdentifier = typeof raw.identifier === 'string' ? raw.identifier.trim() : '';
  const password = typeof raw.password === 'string' ? raw.password : '';
  const portal = typeof raw.portal === 'string' ? raw.portal.trim() : '';

  let normalizedIdentifier = rawIdentifier;

  if (!rawIdentifier) {
    fieldErrors.identifier = 'Email atau nomor telepon wajib diisi.';
  } else if (rawIdentifier.includes('@')) {
    normalizedIdentifier = rawIdentifier.toLowerCase();
    if (!isValidEmail(normalizedIdentifier)) {
      fieldErrors.identifier = 'Format email tidak valid.';
    }
  } else {
    normalizedIdentifier = normalizePhone(rawIdentifier);
    if (!isValidPhone(normalizedIdentifier)) {
      fieldErrors.identifier = 'Format email atau nomor telepon tidak valid.';
    }
  }

  if (!password) {
    fieldErrors.password = 'Kata sandi wajib diisi.';
  } else if (password.length < 6) {
    fieldErrors.password = 'Kata sandi minimal 6 karakter.';
  }

  if (!LOGIN_PORTALS.includes(portal as LoginPortal)) {
    fieldErrors.portal = 'Portal login tidak valid.';
  }

  if (Object.keys(fieldErrors).length > 0) {
    return {
      success: false,
      error: Object.values(fieldErrors)[0],
      fieldErrors,
    };
  }

  return {
    success: true,
    data: {
      identifier: normalizedIdentifier,
      password,
      portal: portal as LoginPortal,
    },
  };
}

function validateBusinessProfile(
  rawProfile: unknown,
  fieldErrors: Record<string, string>,
  requireServices = false,
): BusinessProfileInput | undefined {
  if (!rawProfile || typeof rawProfile !== 'object') {
    fieldErrors.businessProfile = 'Data profil bisnis dan kuesioner wajib diisi.';
    return undefined;
  }

  const profile = rawProfile as Record<string, unknown>;
  const businessName =
    typeof profile.businessName === 'string' ? profile.businessName.trim() : '';
  const businessCategory =
    typeof profile.businessCategory === 'string' ? profile.businessCategory.trim() : '';
  const customCategory =
    typeof profile.customCategory === 'string' ? profile.customCategory.trim() : '';
  const rawIncludedServices = Array.isArray(profile.includedServices)
    ? profile.includedServices.filter((service): service is string => typeof service === 'string')
    : [];
  const includedServices = [...new Set(rawIncludedServices.map((service) => service.trim()))]
    .filter((service) => VENDOR_SERVICE_OPTIONS.includes(service as (typeof VENDOR_SERVICE_OPTIONS)[number]));
  const rawBusinessPhone =
    typeof profile.businessPhone === 'string' ? normalizePhone(profile.businessPhone) : '';
  const country = typeof profile.country === 'string' ? profile.country.trim() : 'Indonesia';
  const provinceCode = typeof profile.provinceCode === 'string' ? profile.provinceCode.trim() : '';
  const province = typeof profile.province === 'string' ? profile.province.trim() : '';
  const regencyCode = typeof profile.regencyCode === 'string' ? profile.regencyCode.trim() : '';
  const regency = typeof profile.regency === 'string' ? profile.regency.trim() : '';
  const districtCode = typeof profile.districtCode === 'string' ? profile.districtCode.trim() : '';
  const district = typeof profile.district === 'string' ? profile.district.trim() : '';
  const postalCode = typeof profile.postalCode === 'string' ? profile.postalCode.trim() : '';
  const businessAddress =
    typeof profile.businessAddress === 'string' ? profile.businessAddress.trim() : '';
  const rawWebsite = typeof profile.website === 'string' ? profile.website.trim() : '';
  const priceRange = typeof profile.priceRange === 'string' ? profile.priceRange.trim() : '';
  const referralSource =
    typeof profile.referralSource === 'string' ? profile.referralSource.trim() : '';
  const referralDetail =
    typeof profile.referralDetail === 'string' ? profile.referralDetail.trim() : '';
  const dataCollectionConsent = Boolean(profile.dataCollectionConsent);
  const marketingOptIn = Boolean(profile.marketingOptIn);

  if (businessCategory.length < 2) {
    fieldErrors.businessCategory = 'Kategori bisnis wajib dipilih.';
  } else if (businessCategory === 'Lainnya' && customCategory.length < 2) {
    fieldErrors.customCategory = 'Mohon tuliskan nama kategori bisnis Anda.';
  }
  if (requireServices && includedServices.length === 0) {
    fieldErrors.includedServices = 'Pilih setidaknya satu layanan yang tersedia dalam usaha Anda.';
  }
  if (rawIncludedServices.length !== includedServices.length) {
    fieldErrors.includedServices = 'Daftar cakupan usaha berisi pilihan yang tidak valid.';
  }
  if (businessName.length < 2) {
    fieldErrors.businessName = 'Nama bisnis minimal 2 karakter.';
  }
  if (rawBusinessPhone && !isValidPhone(rawBusinessPhone)) {
    fieldErrors.businessPhone = 'Nomor telepon perusahaan harus 8-15 digit.';
  }
  if (!country) {
    fieldErrors.country = 'Negara wajib dipilih.';
  }
  if (
    province.length < 2 || regency.length < 2 ||
    !/^\d{2}$/.test(provinceCode) || !/^\d{2}\.\d{2}$/.test(regencyCode) ||
    !regencyCode.startsWith(`${provinceCode}.`) ||
    (districtCode && (!/^\d{2}\.\d{2}\.\d{2}$/.test(districtCode) || !districtCode.startsWith(`${regencyCode}.`))) ||
    (districtCode && district.length < 2)
  ) {
    fieldErrors.district = 'Pilih kecamatan atau kabupaten/kota yang valid.';
  }
  if (postalCode && !POSTAL_CODE_REGEX.test(postalCode)) {
    fieldErrors.postalCode = 'Kode pos harus berupa 4-10 digit angka.';
  }
  if (rawWebsite && !isValidWebsiteUrl(rawWebsite)) {
    fieldErrors.website = 'Format URL situs tidak valid (contoh: https://bisnisanda.com).';
  }
  if (!dataCollectionConsent) {
    fieldErrors.dataCollectionConsent =
      'Anda harus menyetujui pengumpulan data akun dan bisnis.';
  }
  if (!priceRange) {
    fieldErrors.priceRange = 'Silakan pilih rentang harga layanan Anda.';
  }
  if (!referralSource) {
    fieldErrors.referralSource = 'Silakan pilih dari mana Anda mengetahui EOHub.';
  }

  return {
    businessName,
    businessCategory,
    customCategory: businessCategory === 'Lainnya' ? customCategory || undefined : undefined,
    includedServices,
    businessPhone: rawBusinessPhone || undefined,
    country,
    city: regency,
    provinceCode,
    province,
    regencyCode,
    regency,
    districtCode: districtCode || undefined,
    district: district || undefined,
    postalCode: postalCode || undefined,
    businessAddress: businessAddress || undefined,
    website: rawWebsite ? normalizeWebsiteUrl(rawWebsite) : undefined,
    priceRange,
    referralSource,
    referralDetail: referralDetail || undefined,
    dataCollectionConsent,
    marketingOptIn,
  };
}

export function validateRegisterInput(payload: unknown): ValidationResult<RegisterInput> {
  if (!payload || typeof payload !== 'object') {
    return { success: false, error: 'Payload tidak valid.' };
  }

  const raw = payload as Record<string, unknown>;
  const fieldErrors: Record<string, string> = {};

  const username = typeof raw.username === 'string' ? raw.username.trim() : '';
  const email = typeof raw.email === 'string' ? raw.email.trim().toLowerCase() : '';
  const phone = typeof raw.phone === 'string' ? normalizePhone(raw.phone) : '';
  const password = typeof raw.password === 'string' ? raw.password : '';
  const confirmPassword = typeof raw.confirmPassword === 'string' ? raw.confirmPassword : '';
  const role = typeof raw.role === 'string' ? raw.role.trim().toUpperCase() : '';
  const corporateOrganizationName = typeof raw.corporateOrganizationName === 'string'
    ? raw.corporateOrganizationName.trim()
    : '';
  const agreedToTerms = raw.agreedToTerms === undefined ? true : Boolean(raw.agreedToTerms);

  if (!username) {
    fieldErrors.username = 'Nama / Username wajib diisi.';
  } else if (!USERNAME_REGEX.test(username)) {
    fieldErrors.username = 'Nama / Username minimal 3 karakter.';
  }

  if (!email) {
    fieldErrors.email = 'Alamat email wajib diisi.';
  } else if (!isValidEmail(email)) {
    fieldErrors.email = 'Format email tidak valid.';
  }

  if (!phone) {
    fieldErrors.phone = 'Nomor ponsel wajib diisi.';
  } else if (!isValidPhone(phone)) {
    fieldErrors.phone = 'Nomor ponsel harus 8-15 digit.';
  }

  if (!password) {
    fieldErrors.password = 'Kata sandi wajib diisi.';
  } else if (password.length < 6) {
    fieldErrors.password = 'Kata sandi minimal 6 karakter.';
  }

  if (!confirmPassword) {
    fieldErrors.confirmPassword = 'Konfirmasi kata sandi wajib diisi.';
  } else if (password !== confirmPassword) {
    fieldErrors.confirmPassword = 'Konfirmasi kata sandi tidak cocok.';
  }

  if (!REGISTERABLE_ROLES.includes(role as RegisterableRole)) {
    fieldErrors.role = 'Role registrasi tidak tersedia.';
  }
  if (role === 'CLIENT_CORPORATE' && (corporateOrganizationName.length < 2 || corporateOrganizationName.length > 120)) {
    fieldErrors.corporateOrganizationName = 'Nama perusahaan wajib diisi (2–120 karakter).';
  }

  let businessProfile: BusinessProfileInput | undefined;
  if (role === 'PARTNER' || role === 'VENDOR') {
    businessProfile = validateBusinessProfile(raw.businessProfile, fieldErrors, role === 'VENDOR');
    if (!agreedToTerms) {
      fieldErrors.agreedToTerms = 'Anda harus menyetujui Syarat dan Ketentuan EOHub.';
    }
  }

  if (Object.keys(fieldErrors).length > 0) {
    return {
      success: false,
      error: Object.values(fieldErrors)[0],
      fieldErrors,
    };
  }

  return {
    success: true,
    data: {
      username,
      email,
      phone,
      password,
      confirmPassword,
      role: role as RegisterableRole,
      ...(role === 'CLIENT_CORPORATE' ? { corporateOrganizationName } : {}),
      agreedToTerms,
      businessProfile,
    },
  };
}

export function validateUpdateProfileInput(
  payload: unknown
): ValidationResult<UpdateProfileInput> {
  if (!payload || typeof payload !== 'object') {
    return { success: false, error: 'Payload tidak valid.' };
  }

  const raw = payload as Record<string, unknown>;
  const fieldErrors: Record<string, string> = {};
  const result: UpdateProfileInput = {};

  if (typeof raw.username === 'string') {
    const username = raw.username.trim();
    if (!USERNAME_REGEX.test(username)) {
      fieldErrors.username = 'Nama / Username minimal 3 karakter.';
    } else {
      result.username = username;
    }
  }

  if (typeof raw.email === 'string') {
    const email = raw.email.trim().toLowerCase();
    if (!isValidEmail(email)) {
      fieldErrors.email = 'Format email tidak valid.';
    } else {
      result.email = email;
    }
  }

  if (typeof raw.phone === 'string') {
    const phone = normalizePhone(raw.phone);
    if (!isValidPhone(phone)) {
      fieldErrors.phone = 'Nomor telepon harus 8-15 digit.';
    } else {
      result.phone = phone;
    }
  }

  if (raw.businessProfile && typeof raw.businessProfile === 'object') {
    const bp = raw.businessProfile as Record<string, unknown>;
    const bpUpdate: NonNullable<UpdateProfileInput['businessProfile']> = {};

    if (typeof bp.businessName === 'string') {
      const name = bp.businessName.trim();
      if (name.length < 2) {
        fieldErrors.businessName = 'Nama bisnis minimal 2 karakter.';
      } else {
        bpUpdate.businessName = name;
      }
    }

    if (typeof bp.businessCategory === 'string') {
      const cat = bp.businessCategory.trim();
      if (cat.length < 2) {
        fieldErrors.businessCategory = 'Kategori bisnis wajib dipilih.';
      } else {
        bpUpdate.businessCategory = cat;
        if (cat === 'Lainnya' && typeof bp.customCategory === 'string') {
          const custom = bp.customCategory.trim();
          if (custom.length < 2) {
            fieldErrors.customCategory = 'Nama kategori lainnya minimal 2 karakter.';
          } else {
            bpUpdate.customCategory = custom;
          }
        } else if (cat !== 'Lainnya') {
          bpUpdate.customCategory = null;
        }
      }
    }

    if (bp.includedServices !== undefined) {
      if (!Array.isArray(bp.includedServices)) {
        fieldErrors.includedServices = 'Daftar cakupan usaha tidak valid.';
      } else {
        const services = bp.includedServices.filter(
          (service): service is string =>
            typeof service === 'string' &&
            VENDOR_SERVICE_OPTIONS.includes(service.trim() as (typeof VENDOR_SERVICE_OPTIONS)[number]),
        );
        const normalizedServices = [...new Set(services.map((service) => service.trim()))];
        if (normalizedServices.length !== bp.includedServices.length) {
          fieldErrors.includedServices = 'Daftar cakupan usaha berisi pilihan yang tidak valid.';
        } else {
          bpUpdate.includedServices = normalizedServices;
        }
      }
    }

    if (typeof bp.businessPhone === 'string') {
      const phone = normalizePhone(bp.businessPhone);
      if (phone && !isValidPhone(phone)) {
        fieldErrors.businessPhone = 'Nomor telepon bisnis harus 8-15 digit.';
      } else {
        bpUpdate.businessPhone = phone || null;
      }
    }

    if (typeof bp.city === 'string') {
      const city = bp.city.trim();
      if (city && city.length < 2) {
        fieldErrors.city = 'Kota minimal 2 karakter.';
      } else {
        bpUpdate.city = city || null;
      }
    }

    if (typeof bp.postalCode === 'string') {
      const postal = bp.postalCode.trim();
      if (postal && !POSTAL_CODE_REGEX.test(postal)) {
        fieldErrors.postalCode = 'Kode pos harus 4-10 digit angka.';
      } else {
        bpUpdate.postalCode = postal || null;
      }
    }

    if (typeof bp.businessAddress === 'string') {
      bpUpdate.businessAddress = bp.businessAddress.trim() || null;
    }

    if (typeof bp.website === 'string') {
      const site = bp.website.trim();
      if (site && !isValidWebsiteUrl(site)) {
        fieldErrors.website = 'Format URL situs tidak valid.';
      } else {
        bpUpdate.website = site ? normalizeWebsiteUrl(site) : null;
      }
    }

    const socialFields = [
      ['instagramUrl', 'Instagram', ['instagram.com']],
      ['facebookUrl', 'Facebook', ['facebook.com', 'fb.com']],
      ['tiktokUrl', 'TikTok', ['tiktok.com']],
      ['youtubeUrl', 'YouTube', ['youtube.com', 'youtu.be']],
    ] as const;

    for (const [field, label, allowedHosts] of socialFields) {
      if (typeof bp[field] !== 'string') continue;
      const value = bp[field].trim();
      if (value && !isValidSocialUrl(value, allowedHosts)) {
        fieldErrors[field] = `Masukkan tautan ${label} yang valid.`;
      } else {
        bpUpdate[field] = value ? normalizeWebsiteUrl(value) : null;
      }
    }

    result.businessProfile = bpUpdate;
  }

  if (Object.keys(fieldErrors).length > 0) {
    return {
      success: false,
      error: Object.values(fieldErrors)[0],
      fieldErrors,
    };
  }

  return { success: true, data: result };
}
