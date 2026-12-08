import { prisma } from '@/server/lib/prisma';

export type CreatePackageOrderInput = {
  packageId: string;
  eventName: string;
  eventType: string;
  eventDate: string;
  location: string;
  guestCount: number;
  note: string;
};

export class PackageOrderError extends Error {}

export type VendorPackageOrderStatus = 'ACCEPTED' | 'REJECTED';

export async function listClientPackageOrders(userId: string) {
  const orders = await prisma.packageOrder.findMany({
    where: { userId },
    include: { vendorProfile: { select: { businessName: true } } },
    orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
    take: 100,
  });

  return orders.map((order) => ({
    ...order,
  }));
}

export async function createClientPackageOrder(userId: string, input: CreatePackageOrderInput) {
  const vendorPackage = await prisma.vendorPackage.findFirst({
    where: {
      id: input.packageId,
      isActive: true,
      businessProfile: {
        is: {
          verificationStatus: 'VERIFIED',
          user: { is: { role: 'VENDOR', isActive: true } },
        },
      },
    },
    select: {
      id: true,
      name: true,
      price: true,
      capacity: true,
      businessProfileId: true,
    },
  });

  if (!vendorPackage) {
    throw new PackageOrderError('Paket vendor tidak ditemukan atau sudah tidak aktif.');
  }
  if (input.guestCount > vendorPackage.capacity) {
    throw new PackageOrderError(`Jumlah tamu melebihi kapasitas paket (${vendorPackage.capacity} orang).`);
  }

  const order = await prisma.packageOrder.create({
    data: {
      userId,
      vendorProfileId: vendorPackage.businessProfileId,
      vendorPackageId: vendorPackage.id,
      packageName: vendorPackage.name,
      packagePrice: vendorPackage.price,
      eventName: input.eventName,
      eventType: input.eventType,
      eventDate: input.eventDate,
      location: input.location,
      guestCount: input.guestCount,
      note: input.note,
    },
    include: { vendorProfile: { select: { businessName: true } } },
  });

  return order;
}

export async function listVendorPackageOrders(vendorProfileId: string) {
  const [orders, totalOrderCount, pendingCount, acceptedCount, upcomingCount, acceptedValue, activePackageCount] =
    await Promise.all([
      prisma.packageOrder.findMany({
        where: { vendorProfileId },
        include: { user: { select: { username: true, email: true } } },
        orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
        take: 200,
      }),
      prisma.packageOrder.count({ where: { vendorProfileId } }),
      prisma.packageOrder.count({ where: { vendorProfileId, status: 'PENDING' } }),
      prisma.packageOrder.count({ where: { vendorProfileId, status: 'ACCEPTED' } }),
      prisma.packageOrder.count({
        where: {
          vendorProfileId,
          status: 'ACCEPTED',
          eventDate: { gte: new Date().toISOString().slice(0, 10) },
        },
      }),
      prisma.packageOrder.aggregate({
        where: { vendorProfileId, status: 'ACCEPTED' },
        _sum: { packagePrice: true },
      }),
      prisma.vendorPackage.count({ where: { businessProfileId: vendorProfileId, isActive: true } }),
    ]);

  return {
    orders: orders.map((order) => ({
      id: order.id,
      customerName: order.user.username,
      customerEmail: order.user.email,
      packageName: order.packageName,
      packagePrice: order.packagePrice,
      eventName: order.eventName,
      eventType: order.eventType,
      eventDate: order.eventDate,
      location: order.location,
      guestCount: order.guestCount,
      note: order.note,
      status: order.status,
      createdAt: order.createdAt.toISOString(),
    })),
    stats: {
      totalOrderCount,
      pendingCount,
      acceptedCount,
      upcomingCount,
      acceptedValue: acceptedValue._sum.packagePrice ?? 0,
      activePackageCount,
    },
  };
}

export async function respondToVendorPackageOrder(
  vendorProfileId: string,
  orderId: string,
  status: VendorPackageOrderStatus,
) {
  const result = await prisma.packageOrder.updateMany({
    where: { id: orderId, vendorProfileId, status: 'PENDING' },
    data: { status },
  });
  if (!result.count) return null;

  return prisma.packageOrder.findFirst({
    where: { id: orderId, vendorProfileId },
    select: { id: true, status: true, updatedAt: true },
  });
}
