export const ROLES = ['USER', 'CLIENT_CORPORATE', 'PARTNER', 'VENDOR', 'ADMIN'] as const;
export type Role = (typeof ROLES)[number];

export const CLIENT_ROLES = ['USER', 'CLIENT_CORPORATE'] as const;
export type ClientRole = (typeof CLIENT_ROLES)[number];

export const REGISTERABLE_ROLES = ['USER', 'CLIENT_CORPORATE', 'VENDOR'] as const;
export type RegisterableRole = (typeof REGISTERABLE_ROLES)[number];

export const LEGAL_TYPES = ['PERORANGAN', 'CV', 'PT', 'LAINNYA'] as const;
export type LegalType = (typeof LEGAL_TYPES)[number];

export const DOCUMENT_TYPES = [
  'KTP',
  'NIB',
  'NPWP',
  'SIUP',
  'PORTFOLIO',
  'DEED',
  'COMPANY_AUTHORITY',
  'HALAL_CERTIFICATE',
  'HYGIENE_CERTIFICATE',
  'SAFETY_CERTIFICATE',
  'TECHNICAL_CERTIFICATE',
  'BUILDING_FUNCTION_CERTIFICATE',
  'OPERATING_PERMIT',
  'PP23_TAX_LETTER',
  'OTHER',
] as const;
export type DocumentType = (typeof DOCUMENT_TYPES)[number];

/**
 * Login portals map to their permitted account roles:
 * - 'user'         -> USER
 * - 'partner'      -> existing PARTNER accounts
 * - 'vendor_admin' -> VENDOR | ADMIN
 */
export const LOGIN_PORTALS = ['user', 'partner', 'vendor_admin'] as const;
export type LoginPortal = (typeof LOGIN_PORTALS)[number];

export const PORTAL_ALLOWED_ROLES: Record<LoginPortal, readonly Role[]> = {
  user: CLIENT_ROLES,
  partner: ['PARTNER'],
  vendor_admin: ['VENDOR', 'ADMIN'],
};

export const PORTAL_LABELS: Record<LoginPortal, string> = {
  user: 'User',
  partner: 'Partner',
  vendor_admin: 'Vendor',
};

export const ROLE_DEFAULT_REDIRECT: Record<Role, string> = {
  USER: '/dashboard',
  CLIENT_CORPORATE: '/dashboard',
  PARTNER: '/dashboard',
  VENDOR: '/vendor/dashboard',
  ADMIN: '/admin/dashboard',
};

export interface RouteRoleRule {
  prefix: string;
  allowedRoles: readonly Role[];
}

export const ROUTE_ROLE_RULES: readonly RouteRoleRule[] = [
  { prefix: '/dashboard', allowedRoles: ['USER', 'CLIENT_CORPORATE', 'PARTNER'] },
  { prefix: '/events', allowedRoles: CLIENT_ROLES },
  { prefix: '/bookings', allowedRoles: CLIENT_ROLES },
  { prefix: '/partner', allowedRoles: ['PARTNER'] },
  { prefix: '/vendor', allowedRoles: ['VENDOR'] },
  { prefix: '/admin', allowedRoles: ['ADMIN'] },
];

export interface AuthUser {
  id: string;
  username: string;
  email: string;
  phone: string;
  role: Role;
  isActive: boolean;
}

export type VerificationStatus = 'PENDING' | 'VERIFIED' | 'REJECTED';

export interface BusinessProfileSummary {
  id: string;
  businessName: string;
  businessCategory: string;
  customCategory: string | null;
  includedServices: string[];
  businessPhone: string | null;
  country: string;
  city: string | null;
  provinceCode: string | null;
  province: string | null;
  regencyCode: string | null;
  regency: string | null;
  districtCode: string | null;
  district: string | null;
  postalCode: string | null;
  businessAddress: string | null;
  website: string | null;
  instagramUrl: string | null;
  facebookUrl: string | null;
  tiktokUrl: string | null;
  youtubeUrl: string | null;
  priceRange: string | null;
  referralSource: string | null;
  referralDetail: string | null;
  verificationStatus: VerificationStatus;
}

export interface AuthUserWithProfile extends AuthUser {
  createdAt: string;
  businessProfile: BusinessProfileSummary | null;
}

export interface UpdateProfileInput {
  username?: string;
  email?: string;
  phone?: string;
  businessProfile?: {
    businessName?: string;
    businessCategory?: string;
    customCategory?: string | null;
    includedServices?: string[];
    businessPhone?: string | null;
    city?: string | null;
    provinceCode?: string | null;
    province?: string | null;
    regencyCode?: string | null;
    regency?: string | null;
    districtCode?: string | null;
    district?: string | null;
    postalCode?: string | null;
    businessAddress?: string | null;
    website?: string | null;
    instagramUrl?: string | null;
    facebookUrl?: string | null;
    tiktokUrl?: string | null;
    youtubeUrl?: string | null;
  };
}

export function getInitials(label: string, fallback = 'EO'): string {
  const parts = label
    .trim()
    .split(/[\s._-]+/)
    .filter(Boolean);
  if (parts.length === 0) return fallback;
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export interface AuthUserRecord extends AuthUser {
  passwordHash: string;
  businessProfile?: Pick<BusinessProfileSummary, 'verificationStatus'> | null;
}

export interface SessionPayload {
  sub: string;
  username: string;
  email: string;
  phone: string;
  role: Role;
  iat: number;
  exp: number;
}

export interface LoginInput {
  identifier: string; // email atau nomor telepon
  password: string;
  portal: LoginPortal;
}

export interface BusinessDocumentInput {
  documentType: DocumentType;
  fileName: string;
  fileUrl: string;
}

export interface BusinessProfileInput {
  businessName: string;
  businessCategory: string;
  customCategory?: string;
  includedServices?: string[];
  businessPhone?: string;
  country: string;
  city: string;
  provinceCode: string;
  province: string;
  regencyCode: string;
  regency: string;
  districtCode?: string;
  district?: string;
  postalCode?: string;
  businessAddress?: string;
  website?: string;
  priceRange: string;
  referralSource: string;
  referralDetail?: string;
  dataCollectionConsent: boolean;
  marketingOptIn?: boolean;
  documents?: BusinessDocumentInput[];
}

export interface RegisterInput {
  username: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  role: RegisterableRole;
  corporateOrganizationName?: string;
  agreedToTerms?: boolean;
  businessProfile?: BusinessProfileInput;
}
