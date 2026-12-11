import type { PackageOrderStatus, Prisma, Role, VerificationStatus } from '@prisma/client';
import { prisma } from '@/server/lib/prisma';

export const adminRepository = {
  async getOverview() {
    const roles = ['USER', 'CLIENT_CORPORATE', 'PARTNER', 'VENDOR', 'ADMIN'] as const;
    const orderStatuses: PackageOrderStatus[] = ['PENDING', 'ACCEPTED', 'REJECTED'];
    const [userCounts, pendingVerifications, orderCounts, activePackages, inactivePackages] =
      await Promise.all([
        Promise.all(roles.flatMap((role) => [
          prisma.user.count({ where: { role, isActive: true } }),
          prisma.user.count({ where: { role, isActive: false } }),
        ])),
        prisma.businessProfile.count({
          where: {
            verificationStatus: 'PENDING',
            user: { is: { role: { in: ['VENDOR', 'PARTNER'] } } },
          },
        }),
        Promise.all(orderStatuses.map((status) => prisma.packageOrder.count({ where: { status } }))),
        prisma.vendorPackage.count({ where: { isActive: true } }),
        prisma.vendorPackage.count({ where: { isActive: false } }),
      ]);

    return {
      usersByRole: roles.flatMap((role, index) => [
        { role, isActive: true, count: userCounts[index * 2] },
        { role, isActive: false, count: userCounts[index * 2 + 1] },
      ]),
      pendingVerifications,
      ordersByStatus: orderStatuses.map((status, index) => ({ status, count: orderCounts[index] })),
      packagesByStatus: [
        { isActive: true, count: activePackages },
        { isActive: false, count: inactivePackages },
      ],
    };
  },

  async listOrders(status: PackageOrderStatus | undefined, page: number, pageSize: number) {
    const where = status ? { status } : {};
    const [items, total] = await prisma.$transaction([
      prisma.packageOrder.findMany({
        where,
        select: {
          id: true,
          packageName: true,
          packagePrice: true,
          eventName: true,
          eventType: true,
          eventDate: true,
          location: true,
          guestCount: true,
          status: true,
          createdAt: true,
          updatedAt: true,
          user: { select: { id: true, username: true, email: true } },
          vendorProfile: {
            select: {
              id: true,
              businessName: true,
              user: { select: { id: true, username: true, email: true } },
            },
          },
        },
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.packageOrder.count({ where }),
    ]);
    return { items, total, page, pageSize };
  },

  async getFinanceOverview(
    invoiceStatus: 'PAID' | 'OUTSTANDING' | 'OVERDUE' | undefined,
    page: number,
    pageSize: number,
  ) {
    const invoiceWhere = invoiceStatus ? { status: invoiceStatus } : {};
    const [ordersByStatus, invoicesByStatus, invoices, invoiceTotal] = await prisma.$transaction([
      prisma.packageOrder.groupBy({
        by: ['status'],
        orderBy: { status: 'asc' },
        _count: { status: true },
        _sum: { packagePrice: true },
      }),
      prisma.corporateInvoice.groupBy({
        by: ['status'],
        orderBy: { status: 'asc' },
        _count: { status: true },
        _sum: { amount: true },
      }),
      prisma.corporateInvoice.findMany({
        where: invoiceWhere,
        select: {
          id: true,
          invoiceNumber: true,
          description: true,
          amount: true,
          dueAt: true,
          status: true,
          issuedAt: true,
          organization: { select: { name: true } },
          event: { select: { name: true } },
        },
        orderBy: [{ dueAt: 'asc' }, { id: 'asc' }],
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.corporateInvoice.count({ where: invoiceWhere }),
    ]);

    return {
      ordersByStatus: ordersByStatus.map((item) => ({
        status: item.status,
        count: typeof item._count === 'object' ? item._count.status ?? 0 : 0,
        amount: item._sum?.packagePrice ?? 0,
      })),
      invoicesByStatus: invoicesByStatus.map((item) => ({
        status: item.status,
        count: typeof item._count === 'object' ? item._count.status ?? 0 : 0,
        amount: item._sum?.amount ?? 0,
      })),
      invoices,
      invoiceTotal,
      page,
      pageSize,
    };
  },

  async setAccountActiveState(actorUserId: string, userId: string, isActive: boolean, reason: string) {
    return prisma.$transaction(async (transaction) => {
      const target = await transaction.user.findFirst({
        where: { id: userId, role: { in: ['USER', 'CLIENT_CORPORATE', 'PARTNER', 'VENDOR'] } },
        select: { id: true, isActive: true, role: true },
      });
      if (!target || target.isActive === isActive) return false;

      await transaction.user.update({ where: { id: userId }, data: { isActive } });
      await transaction.adminAuditLog.create({
        data: {
          actorUserId,
          action: isActive ? 'ACCOUNT_REACTIVATED' : 'ACCOUNT_SUSPENDED',
          entityType: 'USER',
          entityId: userId,
          reason,
          metadata: { role: target.role, from: target.isActive, to: isActive },
        },
      });
      return true;
    });
  },

  async setPackageCatalogState(actorUserId: string, packageId: string, isActive: boolean, reason: string) {
    return prisma.$transaction(async (transaction) => {
      const item = await transaction.vendorPackage.findUnique({
        where: { id: packageId },
        select: { id: true, isActive: true, businessProfileId: true },
      });
      if (!item || item.isActive === isActive) return false;

      await transaction.vendorPackage.update({ where: { id: packageId }, data: { isActive } });
      await transaction.adminAuditLog.create({
        data: {
          actorUserId,
          action: isActive ? 'CATALOG_ITEM_RESTORED' : 'CATALOG_ITEM_TAKEN_DOWN',
          entityType: 'VENDOR_PACKAGE',
          entityId: packageId,
          reason,
          metadata: { businessProfileId: item.businessProfileId, from: item.isActive, to: isActive },
        },
      });
      return true;
    });
  },

  async listBusinessApplications(
    status: VerificationStatus,
    page: number,
    pageSize: number,
  ) {
    const where: Prisma.BusinessProfileWhereInput = {
      verificationStatus: status,
      user: { is: { role: { in: ['VENDOR', 'PARTNER'] } } },
    };
    const [items, total] = await prisma.$transaction([
      prisma.businessProfile.findMany({
        where,
        select: {
          id: true,
          businessName: true,
          businessCategory: true,
          customCategory: true,
          legalType: true,
          nibNumber: true,
          npwpNumber: true,
          businessPhone: true,
          businessAddress: true,
          city: true,
          country: true,
          provinceCode: true,
          province: true,
          regencyCode: true,
          regency: true,
          districtCode: true,
          district: true,
          postalCode: true,
          referralSource: true,
          referralDetail: true,
          verificationStatus: true,
          createdAt: true,
          documents: {
            select: {
              id: true,
              documentType: true,
              fileName: true,
              fileUrl: true,
              uploadedAt: true,
            },
            orderBy: { uploadedAt: 'desc' },
          },
          user: {
            select: {
              id: true,
              username: true,
              email: true,
              phone: true,
              isActive: true,
              createdAt: true,
            },
          },
        },
        orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.businessProfile.count({ where }),
    ]);

    const referralGroups = await prisma.businessProfile.groupBy({
      by: ['referralSource', 'referralDetail'],
      where: { referralSource: { not: null }, user: { is: { role: { in: ['VENDOR', 'PARTNER'] } } } },
      _count: { _all: true },
      orderBy: { referralSource: 'asc' },
    });
    const referralSummary = referralGroups.map((group) => ({
      source: group.referralSource ?? 'Tidak diketahui',
      detail: group.referralDetail,
      count: group._count._all,
    }));
    return { items, total, page, pageSize, referralSummary };
  },

  async listAuditLogs(page: number, pageSize: number, entityType?: string, query?: string) {
    const where: Prisma.AdminAuditLogWhereInput = {
      ...(entityType ? { entityType } : {}),
      ...(query
        ? {
            OR: [
              { action: { contains: query, mode: 'insensitive' } },
              { entityType: { contains: query, mode: 'insensitive' } },
              { entityId: { contains: query, mode: 'insensitive' } },
              { reason: { contains: query, mode: 'insensitive' } },
              { actor: { is: { username: { contains: query, mode: 'insensitive' } } } },
              { actor: { is: { email: { contains: query, mode: 'insensitive' } } } },
            ],
          }
        : {}),
    };
    const [items, total] = await prisma.$transaction([
      prisma.adminAuditLog.findMany({
        where,
        select: {
          id: true,
          actorUserId: true,
          action: true,
          entityType: true,
          entityId: true,
          reason: true,
          metadata: true,
          createdAt: true,
          actor: { select: { username: true, email: true } },
        },
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.adminAuditLog.count({ where }),
    ]);

    return { items, total, page, pageSize };
  },

  async listUsers(query: string, role: Role | undefined, page: number, pageSize: number) {
    const normalized = query.trim();
    const where: Prisma.UserWhereInput = normalized
      ? {
          ...(role ? { role } : {}),
          OR: [
            { username: { contains: normalized, mode: 'insensitive' } },
            { email: { contains: normalized, mode: 'insensitive' } },
            { phone: { contains: normalized } },
            { businessProfile: { is: { businessName: { contains: normalized, mode: 'insensitive' } } } },
          ],
        }
      : role
        ? { role }
        : {};
    const [items, total] = await prisma.$transaction([
      prisma.user.findMany({
        where,
        select: {
          id: true,
          username: true,
          email: true,
          phone: true,
          role: true,
          isActive: true,
          createdAt: true,
          businessProfile: { select: { businessName: true, businessCategory: true, city: true, verificationStatus: true } },
        },
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.user.count({ where }),
    ]);
    const roles: Role[] = ['ADMIN', 'USER', 'CLIENT_CORPORATE', 'PARTNER', 'VENDOR'];
    const counts = await Promise.all(roles.map((itemRole) => prisma.user.count({ where: { role: itemRole } })));
    return {
      items,
      total,
      page,
      pageSize,
      roleCounts: roles.map((itemRole, index) => ({ role: itemRole, count: counts[index] })),
    };
  },

  async listVendors(query: string, status: VerificationStatus | undefined, page: number, pageSize: number) {
    const normalized = query.trim();
    const where: Prisma.BusinessProfileWhereInput = {
      user: { is: { role: 'VENDOR' } },
      ...(status ? { verificationStatus: status } : {}),
      ...(normalized
        ? {
            OR: [
              { businessName: { contains: normalized, mode: 'insensitive' } },
              { businessCategory: { contains: normalized, mode: 'insensitive' } },
              { city: { contains: normalized, mode: 'insensitive' } },
              { user: { is: { username: { contains: normalized, mode: 'insensitive' } } } },
            ],
          }
        : {}),
    };
    const [items, total] = await prisma.$transaction([
      prisma.businessProfile.findMany({
        where,
        select: {
          id: true,
          businessName: true,
          businessCategory: true,
          customCategory: true,
          city: true,
          verificationStatus: true,
          verifiedAt: true,
          createdAt: true,
          user: { select: { id: true, username: true, email: true, isActive: true } },
          _count: { select: { packages: true } },
          packages: { select: { id: true, name: true, isActive: true }, orderBy: { createdAt: 'desc' }, take: 3 },
        },
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.businessProfile.count({ where }),
    ]);
    return { items, total, page, pageSize };
  },
};
