import { getServerSession } from '@/server/lib/auth-cookies';
import { hashPassword, verifyPassword } from '@/server/lib/password';
import { signSessionToken } from '@/server/lib/session-token';
import { authRepository } from '@/server/repositories/auth.repository';
import {
  PORTAL_ALLOWED_ROLES,
  PORTAL_LABELS,
  REGISTERABLE_ROLES,
  ROLE_DEFAULT_REDIRECT,
  type AuthUser,
  type AuthUserRecord,
  type AuthUserWithProfile,
  type LoginInput,
  type RegisterInput,
  type Role,
  type UpdateProfileInput,
  type VerificationStatus,
} from '@/types/auth';

export class AuthError extends Error {
  readonly statusCode: number;
  readonly code: string;

  constructor(message: string, statusCode = 400, code = 'AUTH_ERROR') {
    super(message);
    this.name = 'AuthError';
    this.statusCode = statusCode;
    this.code = code;
  }
}

function toPublicUser(record: AuthUserRecord): AuthUser {
  return {
    id: record.id,
    username: record.username,
    email: record.email,
    phone: record.phone,
    role: record.role,
    isActive: record.isActive,
  };
}

function isBusinessAccountVerified(record: AuthUserRecord): boolean {
  if (record.role !== 'VENDOR' && record.role !== 'PARTNER') return true;
  return record.businessProfile?.verificationStatus === 'VERIFIED';
}

export async function loginWithPortal(input: LoginInput): Promise<{
  user: AuthUser;
  token: string;
  redirectTo: string;
}> {
  const userRecord = await authRepository.findByIdentifier(input.identifier);

  if (!userRecord || !(await verifyPassword(input.password, userRecord.passwordHash))) {
    throw new AuthError('Email/nomor atau kata sandi salah.', 401, 'INVALID_CREDENTIALS');
  }

  if (!isBusinessAccountVerified(userRecord)) {
    const isRejected = userRecord.businessProfile?.verificationStatus === 'REJECTED';
    throw new AuthError(
      isRejected
        ? 'Pendaftaran bisnis Anda belum disetujui. Silakan hubungi administrator EOHub.'
        : 'Pendaftaran bisnis Anda sedang menunggu verifikasi admin.',
      403,
      isRejected ? 'VERIFICATION_REJECTED' : 'VERIFICATION_PENDING'
    );
  }

  if (!userRecord.isActive) {
    throw new AuthError('Akun tidak aktif.', 403, 'ACCOUNT_INACTIVE');
  }

  const allowedRoles = PORTAL_ALLOWED_ROLES[input.portal];
  if (!allowedRoles.includes(userRecord.role)) {
    throw new AuthError(
      `Akun dengan role ${userRecord.role} tidak dapat login melalui form ${PORTAL_LABELS[input.portal]}.`,
      403,
      'ROLE_PORTAL_MISMATCH'
    );
  }

  const user = toPublicUser(userRecord);
  const token = await signSessionToken(user);
  const redirectTo = ROLE_DEFAULT_REDIRECT[user.role];

  return { user, token, redirectTo };
}

export async function registerUser(input: RegisterInput): Promise<{
  user: AuthUser;
  token: string | null;
  redirectTo: string;
  requiresApproval: boolean;
}> {
  if (!REGISTERABLE_ROLES.includes(input.role)) {
    throw new AuthError(
      'Registrasi untuk role tersebut tidak diizinkan.',
      403,
      'ROLE_NOT_ALLOWED'
    );
  }

  const conflict = await authRepository.findConflict({
    username: input.username,
    email: input.email,
    phone: input.phone,
  });

  if (conflict === 'username') {
    throw new AuthError('Username sudah digunakan.', 409, 'USERNAME_ALREADY_EXISTS');
  }
  if (conflict === 'email') {
    throw new AuthError('Email sudah terdaftar.', 409, 'EMAIL_ALREADY_EXISTS');
  }
  if (conflict === 'phone') {
    throw new AuthError('Nomor telepon sudah terdaftar.', 409, 'PHONE_ALREADY_EXISTS');
  }

  const requiresApproval = input.role === 'PARTNER' || input.role === 'VENDOR';
  const createdRecord = await authRepository.create({
    username: input.username,
    email: input.email,
    phone: input.phone,
    role: input.role,
    isActive: !requiresApproval,
    passwordHash: await hashPassword(input.password),
    businessProfile: input.businessProfile,
  });

  const user = toPublicUser(createdRecord);
  if (requiresApproval) {
    return {
      user,
      token: null,
      redirectTo: '/register/submitted',
      requiresApproval: true,
    };
  }

  const token = await signSessionToken(user);
  const redirectTo = ROLE_DEFAULT_REDIRECT[user.role];

  return { user, token, redirectTo, requiresApproval: false };
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  const session = await getServerSession();
  if (!session) return null;

  const userRecord = await authRepository.findById(session.sub);
  if (!userRecord || !userRecord.isActive || !isBusinessAccountVerified(userRecord)) return null;

  return toPublicUser(userRecord);
}

export async function getCurrentUserWithProfile(): Promise<AuthUserWithProfile | null> {
  const session = await getServerSession();
  if (!session) return null;

  const profile = await authRepository.findProfileById(session.sub);
  if (!profile || !profile.isActive) return null;
  if (
    (profile.role === 'VENDOR' || profile.role === 'PARTNER') &&
    profile.businessProfile?.verificationStatus !== 'VERIFIED'
  ) {
    return null;
  }

  return profile;
}

export async function updateCurrentUserProfile(
  input: UpdateProfileInput
): Promise<AuthUserWithProfile> {
  const current = await getCurrentUserWithProfile();
  if (!current) {
    throw new AuthError('Unauthenticated.', 401, 'UNAUTHENTICATED');
  }

  const conflict = await authRepository.findConflict(
    {
      username: input.username,
      email: input.email,
      phone: input.phone,
    },
    current.id
  );

  if (conflict === 'username') {
    throw new AuthError('Username sudah digunakan.', 409, 'USERNAME_ALREADY_EXISTS');
  }
  if (conflict === 'email') {
    throw new AuthError('Email sudah terdaftar.', 409, 'EMAIL_ALREADY_EXISTS');
  }
  if (conflict === 'phone') {
    throw new AuthError('Nomor telepon sudah terdaftar.', 409, 'PHONE_ALREADY_EXISTS');
  }

  const sanitizedInput: UpdateProfileInput = {
    username: input.username,
    email: input.email,
    phone: input.phone,
    ...(current.businessProfile && input.businessProfile
      ? { businessProfile: input.businessProfile }
      : {}),
  };

  return authRepository.updateProfile(current.id, sanitizedInput);
}

export async function getAdminDashboardOverview(): Promise<{
  admin: AuthUserWithProfile;
  accounts: AuthUserWithProfile[];
}> {
  const admin = await getCurrentUserWithProfile();
  if (!admin) {
    throw new AuthError('Unauthenticated.', 401, 'UNAUTHENTICATED');
  }
  if (admin.role !== 'ADMIN') {
    throw new AuthError('Forbidden.', 403, 'FORBIDDEN');
  }

  const accounts = await authRepository.listAllProfiles();
  return { admin, accounts };
}

export async function reviewBusinessApplication(
  userId: string,
  status: Extract<VerificationStatus, 'VERIFIED' | 'REJECTED'>
): Promise<void> {
  await requireRole(['ADMIN']);
  const updated = await authRepository.updateBusinessVerification(userId, status);
  if (!updated) {
    throw new AuthError(
      'Pendaftaran tidak ditemukan atau sudah diproses sebelumnya.',
      409,
      'APPLICATION_ALREADY_REVIEWED'
    );
  }
}

/**
 * Reusable role guard for Server Components & API Route Handlers.
 * Can be extended with fine-grained permissions later.
 */
export async function requireRole(allowedRoles: readonly Role[]): Promise<AuthUser> {
  const user = await getCurrentUser();
  if (!user) {
    throw new AuthError('Unauthenticated.', 401, 'UNAUTHENTICATED');
  }
  if (!allowedRoles.includes(user.role)) {
    throw new AuthError('Forbidden.', 403, 'FORBIDDEN');
  }
  return user;
}
