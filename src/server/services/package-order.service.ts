import { Prisma } from '@prisma/client';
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

function getTodayInJakarta() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

export async function listClientPackageOrders(userId: string) {
  const orders = await prisma.packageOrder.findMany({
    where: { userId },
    include: {
      vendorProfile: { select: { businessName: true } },
      review: {
        select: {
          id: true,
          rating: true,
          body: true,
          vendorReply: true,
          createdAt: true,
        },
      },
    },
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
      depositPercentage: true,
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

  const inclusions = await prisma.partnerPackageInclusion.findMany({
    where: {
      vendorPackageId: vendorPackage.id,
      vendorProfileId: vendorPackage.businessProfileId,
      status: 'ACTIVE',
      collaboration: { is: { status: 'ACTIVE' } },
      partnerPackage: { is: { isActive: true } },
    },
    include: {
      partnerPackage: { select: { capacity: true } },
      partnerProfile: { select: { businessName: true } },
    },
    orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
  });
  const exceedingPartnerCapacity = inclusions.find(({ partnerPackage }) => input.guestCount > partnerPackage.capacity);
  if (exceedingPartnerCapacity) {
    throw new PackageOrderError(`Jumlah tamu melebihi kapasitas paket partner ${exceedingPartnerCapacity.partnerPackageName} (${exceedingPartnerCapacity.partnerPackage.capacity} orang).`);
  }

  const vendorDeposit = Math.round(vendorPackage.price * vendorPackage.depositPercentage / 100);
  const partnerLines = inclusions.map((inclusion) => ({
    inclusionId: inclusion.id,
    packageName: inclusion.partnerPackageName,
    partnerBusinessName: inclusion.partnerProfile.businessName,
    packagePrice: inclusion.partnerPackagePrice,
    depositAmount: Math.round(inclusion.partnerPackagePrice * inclusion.partnerDepositPercentage / 100),
    depositPercentage: inclusion.partnerDepositPercentage,
  }));
  const packagePrice = vendorPackage.price + partnerLines.reduce((sum, line) => sum + line.packagePrice, 0);
  const depositAmount = vendorDeposit + partnerLines.reduce((sum, line) => sum + line.depositAmount, 0);
  if (!Number.isSafeInteger(packagePrice) || packagePrice > 2_147_483_647 || !Number.isSafeInteger(depositAmount) || depositAmount > 2_147_483_647) {
    throw new PackageOrderError('Total harga atau DP paket melebihi batas yang dapat diproses.');
  }

  const order = await prisma.packageOrder.create({
    data: {
      userId,
      vendorProfileId: vendorPackage.businessProfileId,
      vendorPackageId: vendorPackage.id,
      packageName: vendorPackage.name,
      vendorBasePrice: vendorPackage.price,
      vendorDepositAmount: vendorDeposit,
      packagePrice,
      depositAmount,
      eventName: input.eventName,
      eventType: input.eventType,
      eventDate: input.eventDate,
      location: input.location,
      guestCount: input.guestCount,
      note: input.note,
      partnerLines: { create: partnerLines },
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
      depositAmount: order.depositAmount,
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

export async function createPackageOrderReview(
  userId: string,
  orderId: string,
  rating: number,
  body: string,
) {
  const order = await prisma.packageOrder.findFirst({
    where: {
      id: orderId,
      userId,
      status: 'ACCEPTED',
      vendorPackageId: { not: null },
      eventDate: { lt: getTodayInJakarta() },
    },
    select: { id: true, vendorPackageId: true },
  });
  if (!order) return null;

  try {
    return await prisma.packageReview.create({
      data: {
        orderId: order.id,
        vendorPackageId: order.vendorPackageId,
        rating,
        body,
      },
      select: {
        id: true,
        orderId: true,
        rating: true,
        body: true,
        vendorReply: true,
        createdAt: true,
      },
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2002'
    ) {
      return null;
    }
    throw error;
  }
}

export async function listVendorPackageReviews(vendorProfileId: string) {
  const where = {
    order: { is: { vendorProfileId } },
  };
  const [reviews, summary] = await Promise.all([
    prisma.packageReview.findMany({
      where,
      include: {
        order: {
          select: {
            packageName: true,
            eventName: true,
            eventDate: true,
            user: { select: { username: true } },
          },
        },
      },
      orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
      take: 200,
    }),
    prisma.packageReview.aggregate({
      where,
      _avg: { rating: true },
      _count: { _all: true },
    }),
  ]);

  return {
    reviews: reviews.map((review) => ({
      id: review.id,
      customerName: review.order.user.username,
      packageName: review.order.packageName,
      eventName: review.order.eventName,
      eventDate: review.order.eventDate,
      rating: review.rating,
      review: review.body,
      vendorReply: review.vendorReply,
      createdAt: review.createdAt.toISOString(),
    })),
    summary: {
      averageRating: summary._avg.rating,
      reviewCount: summary._count._all,
    },
  };
}

export async function replyToPackageReview(
  vendorProfileId: string,
  reviewId: string,
  vendorReply: string,
) {
  const result = await prisma.packageReview.updateMany({
    where: {
      id: reviewId,
      order: { is: { vendorProfileId } },
    },
    data: { vendorReply, vendorRepliedAt: new Date() },
  });
  if (!result.count) return null;

  return prisma.packageReview.findUnique({
    where: { id: reviewId },
    select: {
      id: true,
      vendorReply: true,
      vendorRepliedAt: true,
      updatedAt: true,
    },
  });
}

export async function respondToVendorPackageOrder(
  vendorProfileId: string,
  orderId: string,
  status: VendorPackageOrderStatus,
) {
  return prisma.$transaction(async (transaction) => {
    const result = await transaction.packageOrder.updateMany({
      where: { id: orderId, vendorProfileId, status: 'PENDING' },
      data: { status },
    });
    if (!result.count) return null;

    await transaction.packageOrderMessage.create({
      data: {
        orderId,
        kind: 'SYSTEM',
        body: status === 'ACCEPTED'
          ? 'Pesanan Anda telah dikonfirmasi oleh vendor.'
          : 'Pesanan Anda telah ditolak oleh vendor.',
      },
    });

    return transaction.packageOrder.findFirst({
      where: { id: orderId, vendorProfileId },
      select: { id: true, status: true, updatedAt: true },
    });
  });
}

async function findAccessibleOrder(orderId: string, userId: string) {
  return prisma.packageOrder.findFirst({
    where: {
      id: orderId,
      OR: [
        { userId },
        { vendorProfile: { is: { userId } } },
      ],
    },
    include: {
      user: { select: { id: true, username: true } },
      vendorProfile: {
        select: {
          businessName: true,
          user: { select: { id: true, username: true } },
        },
      },
    },
  });
}

export async function listPackageOrderMessages(orderId: string, userId: string) {
  const order = await findAccessibleOrder(orderId, userId);
  if (!order) return null;

  const messages = await prisma.packageOrderMessage.findMany({
    where: { orderId },
    include: { sender: { select: { id: true, username: true } } },
    orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
    take: 200,
  });

  return {
    order: {
      id: order.id,
      eventName: order.eventName,
      packageName: order.packageName,
      status: order.status,
      clientId: order.user.id,
      clientName: order.user.username,
      vendorName: order.vendorProfile.businessName,
      vendorId: order.vendorProfile.user.id,
      viewerId: userId,
      otherPartyName: userId === order.user.id
        ? order.vendorProfile.businessName
        : order.user.username,
    },
    messages: messages.map((message) => ({
      id: message.id,
      body: message.body,
      kind: message.kind,
      createdAt: message.createdAt.toISOString(),
      senderId: message.senderId,
      senderName: message.sender?.username ?? null,
    })),
  };
}

export async function createPackageOrderMessage(orderId: string, userId: string, body: string) {
  const order = await findAccessibleOrder(orderId, userId);
  if (!order) return null;

  const message = await prisma.packageOrderMessage.create({
    data: { orderId, senderId: userId, body, kind: 'USER' },
    include: { sender: { select: { id: true, username: true } } },
  });

  return {
    id: message.id,
    body: message.body,
    kind: message.kind,
    createdAt: message.createdAt.toISOString(),
    senderId: message.senderId,
    senderName: message.sender?.username ?? null,
  };
}
