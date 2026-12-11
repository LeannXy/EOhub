import { AuthError, requireRole } from '@/server/services/auth.service';
import { adminRepository } from '@/server/repositories/admin.repository';
import { authRepository } from '@/server/repositories/auth.repository';
import type { CorporateInvoiceStatus, Role, VerificationStatus } from '@prisma/client';
import type { PackageOrderStatus } from '@prisma/client';

const MAX_PAGE_SIZE = 100;
const ORDER_STATUSES = ['PENDING', 'ACCEPTED', 'REJECTED'] as const;
const CORPORATE_INVOICE_STATUSES = ['PAID', 'OUTSTANDING', 'OVERDUE'] as const;
const ADMIN_USER_ROLES = ['ADMIN', 'USER', 'CLIENT_CORPORATE', 'PARTNER', 'VENDOR'] as const;

function parsePositiveInteger(value: number, fallback: number, max: number) {
  if (!Number.isSafeInteger(value) || value < 1) return fallback;
  return Math.min(value, max);
}

export async function listAdminBusinessApplications(input: {
  status?: string | null;
  page?: string | null;
  pageSize?: string | null;
}) {
  await requireRole(['ADMIN']);
  const status = input.status ?? 'PENDING';
  if (status !== 'PENDING' && status !== 'VERIFIED' && status !== 'REJECTED') {
    throw new AuthError('Status verifikasi tidak valid.', 400, 'INVALID_VERIFICATION_STATUS');
  }
  if (
    (input.page !== undefined && input.page !== null && !/^\d+$/.test(input.page)) ||
    (input.pageSize !== undefined && input.pageSize !== null && !/^\d+$/.test(input.pageSize))
  ) {
    throw new AuthError('Parameter pagination harus berupa bilangan positif.', 400, 'INVALID_PAGINATION');
  }
  const page = parsePositiveInteger(Number(input.page ?? 1), 1, Number.MAX_SAFE_INTEGER);
  const pageSize = parsePositiveInteger(Number(input.pageSize ?? 25), 25, MAX_PAGE_SIZE);
  return adminRepository.listBusinessApplications(status as VerificationStatus, page, pageSize);
}

export async function getAdminOverview() {
  await requireRole(['ADMIN']);
  return adminRepository.getOverview();
}

export async function listAdminOrders(input: {
  status?: string | null;
  page?: string | null;
  pageSize?: string | null;
}) {
  await requireRole(['ADMIN']);
  if (
    (input.page !== undefined && input.page !== null && !/^\d+$/.test(input.page)) ||
    (input.pageSize !== undefined && input.pageSize !== null && !/^\d+$/.test(input.pageSize))
  ) {
    throw new AuthError('Parameter pagination harus berupa bilangan positif.', 400, 'INVALID_PAGINATION');
  }
  const status = input.status;
  if (status && !ORDER_STATUSES.includes(status as (typeof ORDER_STATUSES)[number])) {
    throw new AuthError('Status pesanan tidak valid.', 400, 'INVALID_ORDER_STATUS');
  }
  const page = parsePositiveInteger(Number(input.page ?? 1), 1, Number.MAX_SAFE_INTEGER);
  const pageSize = parsePositiveInteger(Number(input.pageSize ?? 50), 50, MAX_PAGE_SIZE);
  return adminRepository.listOrders(status as PackageOrderStatus | undefined, page, pageSize);
}

export async function getAdminFinanceOverview(input: {
  status?: string | null;
  page?: string | null;
  pageSize?: string | null;
}) {
  await requireRole(['ADMIN']);
  if (
    (input.page !== undefined && input.page !== null && !/^\d+$/.test(input.page)) ||
    (input.pageSize !== undefined && input.pageSize !== null && !/^\d+$/.test(input.pageSize))
  ) {
    throw new AuthError('Parameter pagination harus berupa bilangan positif.', 400, 'INVALID_PAGINATION');
  }
  const status = input.status?.trim();
  if (status && !CORPORATE_INVOICE_STATUSES.includes(status as (typeof CORPORATE_INVOICE_STATUSES)[number])) {
    throw new AuthError('Status invoice tidak valid.', 400, 'INVALID_INVOICE_STATUS');
  }
  const page = parsePositiveInteger(Number(input.page ?? 1), 1, Number.MAX_SAFE_INTEGER);
  const pageSize = parsePositiveInteger(Number(input.pageSize ?? 10), 10, MAX_PAGE_SIZE);
  return adminRepository.getFinanceOverview(
    status as CorporateInvoiceStatus | undefined,
    page,
    pageSize,
  );
}

export async function setAdminAccountStatus(userId: string, isActive: boolean, reason: string) {
  const admin = await requireRole(['ADMIN']);
  const normalizedReason = validateAdminReason(reason);
  if (userId === admin.id) {
    throw new AuthError('Admin tidak dapat menonaktifkan akunnya sendiri.', 400, 'SELF_SUSPENSION_NOT_ALLOWED');
  }
  const updated = await adminRepository.setAccountActiveState(admin.id, userId, isActive, normalizedReason);
  if (!updated) {
    throw new AuthError('Akun tidak ditemukan atau statusnya sudah sesuai.', 409, 'ACCOUNT_STATE_UNCHANGED');
  }
}

export async function setAdminCatalogStatus(packageId: string, isActive: boolean, reason: string) {
  const admin = await requireRole(['ADMIN']);
  const normalizedReason = validateAdminReason(reason);
  const updated = await adminRepository.setPackageCatalogState(admin.id, packageId, isActive, normalizedReason);
  if (!updated) {
    throw new AuthError('Paket tidak ditemukan atau statusnya sudah sesuai.', 409, 'CATALOG_STATE_UNCHANGED');
  }
}

function validateAdminReason(reason: string) {
  const normalized = reason.trim();
  if (!normalized || normalized.length > 1000) {
    throw new AuthError('Alasan wajib diisi dan maksimal 1000 karakter.', 400, 'INVALID_ADMIN_REASON');
  }
  return normalized;
}

export async function listAdminAuditLogs(input: {
  page?: string | null;
  pageSize?: string | null;
  entityType?: string | null;
  query?: string | null;
}) {
  await requireRole(['ADMIN']);
  if (
    (input.page !== undefined && input.page !== null && !/^\d+$/.test(input.page)) ||
    (input.pageSize !== undefined && input.pageSize !== null && !/^\d+$/.test(input.pageSize))
  ) {
    throw new AuthError('Parameter pagination harus berupa bilangan positif.', 400, 'INVALID_PAGINATION');
  }
  const page = parsePositiveInteger(Number(input.page ?? 1), 1, Number.MAX_SAFE_INTEGER);
  const pageSize = parsePositiveInteger(Number(input.pageSize ?? 50), 50, MAX_PAGE_SIZE);
  const entityType = input.entityType?.trim();
  if (entityType && !/^[A-Z][A-Z0-9_]{0,49}$/.test(entityType)) {
    throw new AuthError('Jenis entitas tidak valid.', 400, 'INVALID_ENTITY_TYPE');
  }
  const query = input.query?.trim().slice(0, 100);
  return adminRepository.listAuditLogs(page, pageSize, entityType || undefined, query || undefined);
}

export async function reviewBusinessApplication(
  userId: string,
  status: 'VERIFIED' | 'REJECTED',
  reason?: string,
): Promise<void> {
  const admin = await requireRole(['ADMIN']);
  const normalizedReason = reason?.trim();
  if (status === 'REJECTED' && !normalizedReason) {
    throw new AuthError('Alasan penolakan wajib diisi.', 400, 'REJECTION_REASON_REQUIRED');
  }
  const updated = await authRepository.updateBusinessVerification(
    userId,
    status,
    admin.id,
    normalizedReason,
  );
  if (!updated) {
    throw new AuthError(
      'Pendaftaran tidak ditemukan atau sudah diproses sebelumnya.',
      409,
      'APPLICATION_ALREADY_REVIEWED',
    );
  }
}

export async function listAdminUsers(input: {
  query?: string | null;
  role?: string | null;
  page?: string | null;
  pageSize?: string | null;
}) {
  await requireRole(['ADMIN']);
  if ((input.page && !/^\d+$/.test(input.page)) || (input.pageSize && !/^\d+$/.test(input.pageSize))) {
    throw new AuthError('Parameter pagination harus berupa bilangan positif.', 400, 'INVALID_PAGINATION');
  }
  const role = input.role?.trim();
  if (role && !ADMIN_USER_ROLES.includes(role as (typeof ADMIN_USER_ROLES)[number])) {
    throw new AuthError('Role pengguna tidak valid.', 400, 'INVALID_USER_ROLE');
  }
  const page = parsePositiveInteger(Number(input.page ?? 1), 1, Number.MAX_SAFE_INTEGER);
  const pageSize = parsePositiveInteger(Number(input.pageSize ?? 50), 50, MAX_PAGE_SIZE);
  return adminRepository.listUsers(
    (input.query ?? '').slice(0, 100),
    role as Role | undefined,
    page,
    pageSize,
  );
}

export async function listAdminVendors(input: { query?: string | null; status?: string | null; page?: string | null; pageSize?: string | null }) {
  await requireRole(['ADMIN']);
  if ((input.page && !/^\d+$/.test(input.page)) || (input.pageSize && !/^\d+$/.test(input.pageSize))) {
    throw new AuthError('Parameter pagination harus berupa bilangan positif.', 400, 'INVALID_PAGINATION');
  }
  const status = input.status?.trim();
  if (status && !['PENDING', 'VERIFIED', 'REJECTED'].includes(status)) {
    throw new AuthError('Status verifikasi tidak valid.', 400, 'INVALID_VERIFICATION_STATUS');
  }
  const page = parsePositiveInteger(Number(input.page ?? 1), 1, Number.MAX_SAFE_INTEGER);
  const pageSize = parsePositiveInteger(Number(input.pageSize ?? 50), 50, MAX_PAGE_SIZE);
  return adminRepository.listVendors(
    (input.query ?? '').slice(0, 100),
    status as VerificationStatus | undefined,
    page,
    pageSize,
  );
}
