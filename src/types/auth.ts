export const ROLES = ['USER', 'PARTNER', 'VENDOR', 'ADMIN'] as const;
export type Role = (typeof ROLES)[number];

export const REGISTERABLE_ROLES = ['USER', 'PARTNER', 'VENDOR'] as const;
export type RegisterableRole = (typeof REGISTERABLE_ROLES)[number];

export const LEGAL_TYPES = ['PERORANGAN', 'CV', 'PT', 'LAINNYA'] as const;
export type LegalType = (typeof LEGAL_TYPES)[number];

export const DOCUMENT_TYPES = ['KTP', 'NIB', 'NPWP', 'SIUP', 'PORTFOLIO', 'OTHER'] as const;
export type DocumentType = (typeof DOCUMENT_TYPES)[number];

/**
 * 3 login forms for 4 roles:
 * - 'user'         -> USER
 * - 'partner'      -> PARTNER
 * - 'vendor_admin' -> VENDOR | ADMIN
 */
export const LOGIN_PORTALS = ['user', 'partner', 'vendor_admin'] as const;
export type LoginPortal = (typeof LOGIN_PORTALS)[number];

export const PORTAL_ALLOWED_ROLES: Record<LoginPortal, readonly Role[]> = {
  user: ['USER'],
  partner: ['PARTNER'],
  vendor_admin: ['VENDOR', 'ADMIN'],
};

export const PORTAL_LABELS: Record<LoginPortal, string> = {
  user: 'User',
  partner: 'Partner',
  vendor_admin: 'Vendor & Admin',
};

export const ROLE_DEFAULT_REDIRECT: Record<Role, string> = {
  USER: '/dashboard',
  PARTNER: '/partner/dashboard',
  VENDOR: '/vendor/dashboard',
  ADMIN: '/admin/dashboard',
};

export interface RouteRoleRule {
  prefix: string;
  allowedRoles: readonly Role[];
}

export const ROUTE_ROLE_RULES: readonly RouteRoleRule[] = [
  { prefix: '/dashboard', allowedRoles: ['USER'] },
  { prefix: '/events', allowedRoles: ['USER'] },
  { prefix: '/bookings', allowedRoles: ['USER'] },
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

export interface AuthUserRecord extends AuthUser {
  passwordHash: string;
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
  businessAddress: string;
  description?: string;
  legalType: LegalType;
  nibNumber?: string;
  npwpNumber?: string;
  documents: BusinessDocumentInput[];
}

export interface RegisterInput {
  username: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  role: RegisterableRole;
  businessProfile?: BusinessProfileInput;
}
