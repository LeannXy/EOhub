import {
  DOCUMENT_TYPES,
  LEGAL_TYPES,
  LOGIN_PORTALS,
  REGISTERABLE_ROLES,
  type BusinessDocumentInput,
  type BusinessProfileInput,
  type DocumentType,
  type LegalType,
  type LoginInput,
  type LoginPortal,
  type RegisterInput,
  type RegisterableRole,
} from '@/types/auth';

export interface ValidationResult<T> {
  success: boolean;
  data?: T;
  error?: string;
  fieldErrors?: Record<string, string>;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_REGEX = /^[a-zA-Z0-9._-]{3,30}$/;
const PHONE_DIGITS_REGEX = /^\+?[0-9]{8,15}$/;

export function normalizePhone(value: string): string {
  return value.trim().replace(/[\s()-]/g, '');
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
  fieldErrors: Record<string, string>
): BusinessProfileInput | undefined {
  if (!rawProfile || typeof rawProfile !== 'object') {
    fieldErrors.businessProfile = 'Identitas bisnis, legalitas, dan dokumen wajib diisi.';
    return undefined;
  }

  const profile = rawProfile as Record<string, unknown>;
  const businessName =
    typeof profile.businessName === 'string' ? profile.businessName.trim() : '';
  const businessCategory =
    typeof profile.businessCategory === 'string' ? profile.businessCategory.trim() : '';
  const businessAddress =
    typeof profile.businessAddress === 'string' ? profile.businessAddress.trim() : '';
  const description =
    typeof profile.description === 'string' ? profile.description.trim() : undefined;
  const legalType =
    typeof profile.legalType === 'string' ? profile.legalType.trim().toUpperCase() : '';
  const nibNumber = typeof profile.nibNumber === 'string' ? profile.nibNumber.trim() : '';
  const npwpNumber = typeof profile.npwpNumber === 'string' ? profile.npwpNumber.trim() : '';

  if (businessName.length < 2) {
    fieldErrors.businessName = 'Nama bisnis minimal 2 karakter.';
  }
  if (businessCategory.length < 2) {
    fieldErrors.businessCategory = 'Kategori bisnis wajib diisi.';
  }
  if (businessAddress.length < 5) {
    fieldErrors.businessAddress = 'Alamat bisnis minimal 5 karakter.';
  }
  if (!LEGAL_TYPES.includes(legalType as LegalType)) {
    fieldErrors.legalType = 'Bentuk legalitas tidak valid.';
  }
  if (!nibNumber && !npwpNumber) {
    fieldErrors.legalityNumber = 'Isi minimal nomor NIB atau NPWP untuk legalitas.';
  }

  const rawDocs = Array.isArray(profile.documents) ? profile.documents : [];
  const documents: BusinessDocumentInput[] = [];

  for (const item of rawDocs) {
    if (!item || typeof item !== 'object') continue;
    const doc = item as Record<string, unknown>;
    const documentType =
      typeof doc.documentType === 'string' ? doc.documentType.trim().toUpperCase() : 'OTHER';
    const fileName = typeof doc.fileName === 'string' ? doc.fileName.trim() : '';
    const fileUrl = typeof doc.fileUrl === 'string' ? doc.fileUrl.trim() : '';

    if (fileName && fileUrl && DOCUMENT_TYPES.includes(documentType as DocumentType)) {
      documents.push({
        documentType: documentType as DocumentType,
        fileName,
        fileUrl,
      });
    }
  }

  if (documents.length === 0) {
    fieldErrors.documents = 'Minimal 1 dokumen pendukung wajib dilampirkan.';
  }

  return {
    businessName,
    businessCategory,
    businessAddress,
    description: description || undefined,
    legalType: legalType as LegalType,
    nibNumber: nibNumber || undefined,
    npwpNumber: npwpNumber || undefined,
    documents,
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

  if (!username) {
    fieldErrors.username = 'Username wajib diisi.';
  } else if (!USERNAME_REGEX.test(username)) {
    fieldErrors.username =
      'Username 3-30 karakter (huruf, angka, titik, garis bawah, atau strip).';
  }

  if (!email) {
    fieldErrors.email = 'Email wajib diisi.';
  } else if (!isValidEmail(email)) {
    fieldErrors.email = 'Format email tidak valid.';
  }

  if (!phone) {
    fieldErrors.phone = 'Nomor telepon wajib diisi.';
  } else if (!isValidPhone(phone)) {
    fieldErrors.phone = 'Nomor telepon harus 8-15 digit.';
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
    fieldErrors.role = 'Role registrasi hanya tersedia untuk USER, PARTNER, atau VENDOR.';
  }

  let businessProfile: BusinessProfileInput | undefined;
  if (role === 'PARTNER' || role === 'VENDOR') {
    businessProfile = validateBusinessProfile(raw.businessProfile, fieldErrors);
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
      businessProfile,
    },
  };
}
