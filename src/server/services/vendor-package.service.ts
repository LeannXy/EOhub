import { io } from 'next/cache';
import { prisma } from '@/server/lib/prisma';
import type {
  PublicBusinessDirectoryEntry,
  PublicPackageReview,
  PublicVendorPackage,
  PublicVendorProfile,
  VendorPackageInput,
} from '@/types/vendor-package';

export class VendorPackageValidationError extends Error {}

async function getTodayInJakarta() {
  await io();
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

async function publicPackageReviewWhere(packageIds: string[]) {
  return {
    vendorPackageId: { in: packageIds },
    order: {
      is: {
        status: 'ACCEPTED' as const,
        eventDate: { lt: await getTodayInJakarta() },
      },
    },
  };
}

async function getPublicPackageReviewSummaries(packageIds: string[]) {
  if (packageIds.length === 0) return new Map<string, { averageRating: number | null; reviewCount: number }>();
  const summaries = await prisma.packageReview.groupBy({
    by: ['vendorPackageId'],
    where: await publicPackageReviewWhere(packageIds),
    _avg: { rating: true },
    _count: { _all: true },
  });

  return new Map(
    summaries.flatMap((summary) =>
      summary.vendorPackageId
        ? [[summary.vendorPackageId, {
            averageRating: summary._avg.rating,
            reviewCount: summary._count._all,
          }] as const]
        : [],
    ),
  );
}

function toPublicPackageReview(review: {
  id: string;
  rating: number;
  body: string;
  vendorReply: string | null;
  createdAt: Date;
  order: {
    packageName: string;
    eventName: string;
    user: { username: string };
  };
}): PublicPackageReview {
  return {
    id: review.id,
    customerName: review.order.user.username,
    packageName: review.order.packageName,
    eventName: review.order.eventName,
    rating: review.rating,
    review: review.body,
    vendorReply: review.vendorReply,
    createdAt: review.createdAt.toISOString(),
  };
}

const MAX_NAME_LENGTH = 100;
const MAX_CATEGORY_LENGTH = 80;
const MAX_DESCRIPTION_LENGTH = 2000;
const MAX_CONTENT_ITEMS = 30;
const MAX_SUPPORTING_IMAGES = 8;
const SEED_PACKAGE_IMAGES = new Set([
  '/images/packages/ai-catering.svg',
  '/images/packages/ai-photobooth-360.svg',
  '/images/packages/ai-decoration.svg',
]);
const activePartnerPackageSelect = {
  vendorInclusions: {
    where: {
      status: 'ACTIVE' as const,
      collaboration: { is: { status: 'ACTIVE' as const } },
      partnerPackage: { is: { isActive: true } },
    },
    select: {
      vendorPackageName: true,
      partnerPackageName: true,
      partnerPackagePrice: true,
      partnerDepositPercentage: true,
      partnerPackage: { select: { name: true, price: true, depositPercentage: true } },
      partnerProfile: { select: { businessName: true } },
    },
  },
};

function getPublicPackagePricing(
  basePrice: number,
  depositPercentage: number,
  inclusions: { partnerPackageName: string; partnerPackagePrice: number; partnerDepositPercentage: number; partnerProfile: { businessName: string } }[],
) {
  const partnerPackages = inclusions.map((item) => ({
    name: item.partnerPackageName,
    businessName: item.partnerProfile.businessName,
    price: item.partnerPackagePrice,
    depositPercentage: item.partnerDepositPercentage,
  }));
  const price = basePrice + partnerPackages.reduce((total, item) => total + item.price, 0);
  const depositAmount = Math.round(basePrice * depositPercentage / 100) + partnerPackages.reduce(
    (total, item) => total + Math.round(item.price * item.depositPercentage / 100),
    0,
  );
  return { price, basePrice, depositAmount, partnerPackages };
}

function isPackageImageUrl(value: string) {
  return value.length <= 2048 && (
    value.startsWith('/api/vendor/package-media/vendor-packages/') ||
    SEED_PACKAGE_IMAGES.has(value)
  );
}

export function validateVendorPackageInput(value: unknown): VendorPackageInput {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new VendorPackageValidationError('Data paket tidak valid.');
  }

  const input = value as Record<string, unknown>;
  const name = typeof input.name === 'string' ? input.name.trim() : '';
  const category = typeof input.category === 'string' ? input.category.trim() : '';
  const description = typeof input.description === 'string' ? input.description.trim() : '';
  const price = typeof input.price === 'number' ? input.price : Number(input.price);
  const depositPercentage = typeof input.depositPercentage === 'number'
    ? input.depositPercentage
    : Number(input.depositPercentage ?? 30);
  const capacity = typeof input.capacity === 'number' ? input.capacity : Number(input.capacity);
  const contents = Array.isArray(input.contents)
    ? input.contents.filter((item): item is string => typeof item === 'string').map((item) => item.trim()).filter(Boolean)
    : [];
  const supportingImageUrls = Array.isArray(input.supportingImageUrls)
    ? input.supportingImageUrls.filter((url): url is string => typeof url === 'string').map((url) => url.trim()).filter(Boolean)
    : [];
  const thumbnailUrl = input.thumbnailUrl === null || input.thumbnailUrl === ''
    ? null
    : typeof input.thumbnailUrl === 'string' ? input.thumbnailUrl.trim() : null;

  if (name.length < 2 || name.length > MAX_NAME_LENGTH) {
    throw new VendorPackageValidationError(`Nama paket wajib diisi (2-${MAX_NAME_LENGTH} karakter).`);
  }
  if (category.length < 2 || category.length > MAX_CATEGORY_LENGTH) {
    throw new VendorPackageValidationError(`Kategori paket wajib diisi (2-${MAX_CATEGORY_LENGTH} karakter).`);
  }
  if (!Number.isSafeInteger(price) || price < 0 || price > 2_147_483_647) {
    throw new VendorPackageValidationError('Harga paket harus berupa angka rupiah yang valid.');
  }
  if (!Number.isSafeInteger(capacity) || capacity < 1 || capacity > 2_147_483_647) {
    throw new VendorPackageValidationError('Kapasitas tamu harus berupa bilangan bulat minimal 1.');
  }
  if (!Number.isSafeInteger(depositPercentage) || depositPercentage < 0 || depositPercentage > 100) {
    throw new VendorPackageValidationError('Persentase DP harus berupa bilangan bulat 0–100%.');
  }
  if (contents.length > MAX_CONTENT_ITEMS || contents.some((item) => item.length > 120)) {
    throw new VendorPackageValidationError(`Isi paket maksimal ${MAX_CONTENT_ITEMS} item, masing-masing maksimal 120 karakter.`);
  }
  if (description.length > MAX_DESCRIPTION_LENGTH) {
    throw new VendorPackageValidationError(`Deskripsi maksimal ${MAX_DESCRIPTION_LENGTH} karakter.`);
  }
  if ((thumbnailUrl && !isPackageImageUrl(thumbnailUrl)) || supportingImageUrls.length > MAX_SUPPORTING_IMAGES || supportingImageUrls.some((url) => !isPackageImageUrl(url))) {
    throw new VendorPackageValidationError('Foto harus dipilih dari perangkat. Maksimal 8 foto pendukung.');
  }

  return {
    name,
    category,
    contents,
    description,
    price,
    depositPercentage,
    capacity,
    thumbnailUrl,
    supportingImageUrls,
    ...(typeof input.isActive === 'boolean' ? { isActive: input.isActive } : {}),
  };
}

export async function listVendorPackages(businessProfileId: string) {
  return prisma.vendorPackage.findMany({
    where: { businessProfileId },
    orderBy: [{ updatedAt: 'desc' }, { id: 'asc' }],
  });
}

export async function listPublicVendorPackages(): Promise<PublicVendorPackage[]> {
  const packages = await prisma.vendorPackage.findMany({
    where: {
      isActive: true,
      businessProfile: {
        is: {
          verificationStatus: 'VERIFIED',
          user: { is: { role: 'VENDOR', isActive: true } },
        },
      },
    },
    select: {
      ...activePartnerPackageSelect,
      id: true,
      name: true,
      category: true,
      description: true,
      price: true,
      depositPercentage: true,
      capacity: true,
      contents: true,
      thumbnailUrl: true,
      supportingImageUrls: true,
      createdAt: true,
      businessProfile: {
        select: {
          businessName: true,
          city: true,
          user: { select: { username: true } },
        },
      },
    },
    orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
  });
  const reviewSummaries = await getPublicPackageReviewSummaries(
    packages.map((item) => item.id),
  );

<<<<<<< HEAD
  return packages.map((item) => ({
    id: item.id,
    averageRating: reviewSummaries.get(item.id)?.averageRating ?? null,
    reviewCount: reviewSummaries.get(item.id)?.reviewCount ?? 0,
    name: item.name,
    category: item.category,
    description: item.description,
    price: item.price,
    capacity: item.capacity,
    contents: item.contents,
    thumbnailUrl: item.thumbnailUrl,
    supportingImageUrls: item.supportingImageUrls,
    createdAt: item.createdAt.toISOString(),
    vendorName: item.businessProfile.businessName,
    vendorUsername: item.businessProfile.user.username,
    city: item.businessProfile.city,
  }));
=======
  return packages.map((item) => {
    const pricing = getPublicPackagePricing(item.price, item.depositPercentage, item.vendorInclusions);
    return {
      id: item.id,
      name: item.name,
      category: item.category,
      description: item.description,
      ...pricing,
      depositPercentage: item.depositPercentage,
      capacity: item.capacity,
      contents: item.contents,
      thumbnailUrl: item.thumbnailUrl,
      supportingImageUrls: item.supportingImageUrls,
      createdAt: item.createdAt.toISOString(),
      vendorName: item.businessProfile.businessName,
      accountType: 'VENDOR',
      vendorUsername: item.businessProfile.user.username,
      city: item.businessProfile.city,
    };
  });
>>>>>>> f356c5b95d0c72caff868235eca36efbc595fb0d
}

export async function listPublicVendorPackageCategories(): Promise<string[]> {
  const categories = await prisma.vendorPackage.findMany({
    where: {
      isActive: true,
      businessProfile: {
        is: {
          verificationStatus: 'VERIFIED',
          user: { is: { role: 'VENDOR', isActive: true } },
        },
      },
    },
    select: { category: true },
    distinct: ['category'],
    orderBy: { category: 'asc' },
  });

  return categories.map((item) => item.category);
}

export async function listPublicBusinessDirectory(): Promise<PublicBusinessDirectoryEntry[]> {
  const profiles = await prisma.businessProfile.findMany({
    where: {
      verificationStatus: 'VERIFIED',
      user: {
        is: {
          role: { in: ['VENDOR', 'PARTNER'] },
          isActive: true,
        },
      },
    },
    select: {
      businessName: true,
      businessCategory: true,
      customCategory: true,
      city: true,
      description: true,
      createdAt: true,
      _count: {
        select: { packages: { where: { isActive: true } } },
      },
      user: { select: { username: true, role: true } },
      packages: {
        where: { isActive: true },
        select: {
          ...activePartnerPackageSelect,
          id: true,
          name: true,
          category: true,
          thumbnailUrl: true,
          supportingImageUrls: true,
        },
        orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
        take: 2,
      },
    },
    orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
  });

  return profiles.flatMap((profile) => {
    const accountType = profile.user.role;
    if (accountType !== 'VENDOR' && accountType !== 'PARTNER') return [];

    return [{
      username: profile.user.username,
      businessName: profile.businessName,
      accountType,
      category:
        profile.businessCategory === 'Lainnya' && profile.customCategory
          ? profile.customCategory
          : profile.businessCategory,
      city: profile.city,
      description: profile.description,
      joinedAt: profile.createdAt.toISOString(),
      productCount: profile._count.packages,
      products: profile.packages,
    }];
  });
}

export async function getPublicVendorProfileByUsername(
  username: string,
): Promise<PublicVendorProfile | null> {
  const profile = await prisma.businessProfile.findFirst({
    where: {
      verificationStatus: 'VERIFIED',
      user: {
        is: {
          username,
          role: { in: ['VENDOR', 'PARTNER'] },
          isActive: true,
        },
      },
    },
    select: {
      id: true,
      businessName: true,
      businessCategory: true,
      customCategory: true,
      city: true,
      postalCode: true,
      country: true,
      businessAddress: true,
      businessPhone: true,
      website: true,
      instagramUrl: true,
      facebookUrl: true,
      tiktokUrl: true,
      youtubeUrl: true,
      description: true,
      verifiedAt: true,
      createdAt: true,
      _count: {
        select: {
          packages: { where: { isActive: true } },
          receivedPackageOrders: { where: { status: 'ACCEPTED' } },
        },
      },
      user: { select: { username: true, role: true } },
      packages: {
        where: { isActive: true },
        select: {
          ...activePartnerPackageSelect,
          id: true,
          name: true,
          category: true,
          description: true,
          price: true,
          depositPercentage: true,
          capacity: true,
          contents: true,
          thumbnailUrl: true,
          supportingImageUrls: true,
          createdAt: true,
        },
        orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
        take: 100,
      },
    },
  });

  if (!profile || (profile.user.role !== 'VENDOR' && profile.user.role !== 'PARTNER')) {
    return null;
  }
  const accountType = profile.user.role;

  const packageIds = profile.packages.map((item) => item.id);
  const today = await getTodayInJakarta();
  const reviewWhere = {
    order: {
      is: {
        vendorProfileId: profile.id,
        status: 'ACCEPTED' as const,
        eventDate: { lt: today },
      },
    },
  };
  const [packageReviewSummaries, profileReviewSummary, reviews] = await Promise.all([
    getPublicPackageReviewSummaries(packageIds),
    prisma.packageReview.aggregate({
      where: reviewWhere,
      _avg: { rating: true },
      _count: { _all: true },
    }),
    prisma.packageReview.findMany({
      where: reviewWhere,
      include: {
        order: {
          select: {
            packageName: true,
            eventName: true,
            user: { select: { username: true } },
          },
        },
      },
      orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
      take: 100,
    }),
  ]);

  return {
    username: profile.user.username,
    accountType,
    businessName: profile.businessName,
    businessCategory: profile.businessCategory,
    customCategory: profile.customCategory,
    city: profile.city,
    postalCode: profile.postalCode,
    country: profile.country,
    businessAddress: profile.businessAddress,
    businessPhone: profile.businessPhone,
    website: profile.website,
    instagramUrl: profile.instagramUrl,
    facebookUrl: profile.facebookUrl,
    tiktokUrl: profile.tiktokUrl,
    youtubeUrl: profile.youtubeUrl,
    description: profile.description,
    verifiedAt: profile.verifiedAt?.toISOString() ?? null,
    joinedAt: profile.createdAt.toISOString(),
    activePackageCount: profile._count.packages,
    acceptedOrderCount: profile._count.receivedPackageOrders,
<<<<<<< HEAD
    averageRating: profileReviewSummary._avg.rating,
    reviewCount: profileReviewSummary._count._all,
    reviews: reviews.map(toPublicPackageReview),
    packages: profile.packages.map((item) => ({
      id: item.id,
      averageRating: packageReviewSummaries.get(item.id)?.averageRating ?? null,
      reviewCount: packageReviewSummaries.get(item.id)?.reviewCount ?? 0,
      name: item.name,
      category: item.category,
      description: item.description,
      price: item.price,
      capacity: item.capacity,
      contents: item.contents,
      thumbnailUrl: item.thumbnailUrl,
      supportingImageUrls: item.supportingImageUrls,
      createdAt: item.createdAt.toISOString(),
      vendorName: profile.businessName,
      vendorUsername: profile.user.username,
      city: profile.city,
    })),
=======
    packages: profile.packages.map((item) => {
      const pricing = getPublicPackagePricing(item.price, item.depositPercentage, item.vendorInclusions);
      return {
        id: item.id,
        name: item.name,
        category: item.category,
        description: item.description,
        ...pricing,
        depositPercentage: item.depositPercentage,
        capacity: item.capacity,
        contents: item.contents,
        thumbnailUrl: item.thumbnailUrl,
        supportingImageUrls: item.supportingImageUrls,
        createdAt: item.createdAt.toISOString(),
        vendorName: profile.businessName,
        accountType,
        vendorUsername: profile.user.username,
        city: profile.city,
      };
    }),
>>>>>>> f356c5b95d0c72caff868235eca36efbc595fb0d
  };
}

export async function getPublicVendorPackageById(id: string): Promise<PublicVendorPackage | null> {
  const item = await prisma.vendorPackage.findFirst({
    where: {
      id,
      isActive: true,
      businessProfile: {
        is: {
          verificationStatus: 'VERIFIED',
          user: { is: { role: { in: ['VENDOR', 'PARTNER'] }, isActive: true } },
        },
      },
    },
    select: {
      ...activePartnerPackageSelect,
      id: true,
      name: true,
      category: true,
      description: true,
      price: true,
      depositPercentage: true,
      capacity: true,
      contents: true,
      thumbnailUrl: true,
      supportingImageUrls: true,
      createdAt: true,
      businessProfile: {
        select: {
          businessName: true,
          city: true,
          user: { select: { username: true, role: true } },
        },
      },
    },
  });

  if (!item) return null;
<<<<<<< HEAD
  const today = await getTodayInJakarta();
  const reviewWhere = {
    vendorPackageId: id,
    order: {
      is: {
        status: 'ACCEPTED' as const,
        eventDate: { lt: today },
      },
    },
  };
  const [reviewSummary, reviews] = await Promise.all([
    prisma.packageReview.aggregate({
      where: reviewWhere,
      _avg: { rating: true },
      _count: { _all: true },
    }),
    prisma.packageReview.findMany({
      where: reviewWhere,
      include: {
        order: {
          select: {
            packageName: true,
            eventName: true,
            user: { select: { username: true } },
          },
        },
      },
      orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
      take: 100,
    }),
  ]);
=======
  const accountType = item.businessProfile.user.role;
  if (accountType !== 'VENDOR' && accountType !== 'PARTNER') return null;
  const pricing = getPublicPackagePricing(item.price, item.depositPercentage, item.vendorInclusions);
>>>>>>> f356c5b95d0c72caff868235eca36efbc595fb0d
  return {
    id: item.id,
    averageRating: reviewSummary._avg.rating,
    reviewCount: reviewSummary._count._all,
    reviews: reviews.map(toPublicPackageReview),
    name: item.name,
    category: item.category,
    description: item.description,
    ...pricing,
    depositPercentage: item.depositPercentage,
    capacity: item.capacity,
    contents: item.contents,
    thumbnailUrl: item.thumbnailUrl,
    supportingImageUrls: item.supportingImageUrls,
    createdAt: item.createdAt.toISOString(),
    vendorName: item.businessProfile.businessName,
    accountType,
    vendorUsername: item.businessProfile.user.username,
    city: item.businessProfile.city,
  };
}

export async function getVendorPackage(businessProfileId: string, id: string) {
  return prisma.vendorPackage.findFirst({ where: { id, businessProfileId } });
}

export async function createVendorPackage(businessProfileId: string, input: VendorPackageInput) {
  return prisma.vendorPackage.create({
    data: {
      businessProfileId,
      name: input.name,
      category: input.category,
      contents: input.contents,
      description: input.description,
      price: input.price,
      depositPercentage: input.depositPercentage,
      capacity: input.capacity,
      thumbnailUrl: input.thumbnailUrl,
      supportingImageUrls: input.supportingImageUrls,
      ...(typeof input.isActive === 'boolean' ? { isActive: input.isActive } : {}),
    },
  });
}

export async function updateVendorPackage(
  businessProfileId: string,
  id: string,
  input: VendorPackageInput,
) {
  return prisma.$transaction(async (transaction) => {
    const existing = await transaction.vendorPackage.findFirst({ where: { id, businessProfileId } });
    if (!existing) return null;
    const termsChanged = existing.name !== input.name ||
      existing.category !== input.category ||
      existing.description !== input.description ||
      existing.price !== input.price ||
      existing.depositPercentage !== input.depositPercentage ||
      existing.capacity !== input.capacity ||
      JSON.stringify(existing.contents) !== JSON.stringify(input.contents) ||
      (typeof input.isActive === 'boolean' && existing.isActive !== input.isActive);

    const result = await transaction.vendorPackage.updateMany({
      where: { id, businessProfileId },
      data: {
        name: input.name,
        category: input.category,
        contents: input.contents,
        description: input.description,
        price: input.price,
        depositPercentage: input.depositPercentage,
        capacity: input.capacity,
        thumbnailUrl: input.thumbnailUrl,
        supportingImageUrls: input.supportingImageUrls,
        ...(typeof input.isActive === 'boolean' ? { isActive: input.isActive } : {}),
      },
    });
    if (!result.count) return null;
    if (termsChanged) {
      await transaction.partnerPackageInclusion.updateMany({
        where: {
          OR: [{ vendorPackageId: id }, { partnerPackageId: id }],
          status: { in: ['PENDING', 'ACTIVE'] },
        },
        data: { status: 'REMOVED' },
      });
    }
    return transaction.vendorPackage.findFirst({ where: { id, businessProfileId } });
  });
}

export async function deleteVendorPackage(businessProfileId: string, id: string) {
  const result = await prisma.vendorPackage.deleteMany({ where: { id, businessProfileId } });
  return result.count > 0;
}
