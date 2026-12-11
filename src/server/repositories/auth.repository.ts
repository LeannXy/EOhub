import { prisma } from '@/server/lib/prisma';
import type { Prisma } from '@prisma/client';
import type {
  AuthUserRecord,
  AuthUserWithProfile,
  BusinessProfileInput,
  RegisterableRole,
  UpdateProfileInput,
  VerificationStatus,
} from '@/types/auth';

export interface CreateAuthUserInput {
  username: string;
  email: string;
  phone: string;
  passwordHash: string;
  role: RegisterableRole;
  isActive: boolean;
  corporateOrganizationName?: string;
  businessProfile?: BusinessProfileInput;
}

export interface IAuthRepository {
  findByIdentifier(identifier: string): Promise<AuthUserRecord | null>;
  findById(id: string): Promise<AuthUserRecord | null>;
  findProfileById(id: string): Promise<AuthUserWithProfile | null>;
  findConflict(
    input: {
      username?: string;
      email?: string;
      phone?: string;
    },
    excludeUserId?: string,
    transaction?: Prisma.TransactionClient,
  ): Promise<'username' | 'email' | 'phone' | null>;
  create(input: CreateAuthUserInput, transaction?: Prisma.TransactionClient): Promise<AuthUserRecord>;
  updateProfile(id: string, input: UpdateProfileInput): Promise<AuthUserWithProfile>;
  listAllProfiles(): Promise<AuthUserWithProfile[]>;
  updateBusinessVerification(
    userId: string,
    status: Extract<VerificationStatus, 'VERIFIED' | 'REJECTED'>,
    actorUserId: string,
    reason?: string
  ): Promise<boolean>;
}

function mapUserWithProfile(
  row: Awaited<ReturnType<typeof prisma.user.findUnique<{
    where: { id: string };
    include: { businessProfile: true };
  }>>>
): AuthUserWithProfile | null {
  if (!row) return null;
  return {
    id: row.id,
    username: row.username,
    email: row.email,
    phone: row.phone,
    role: row.role,
    isActive: row.isActive,
    createdAt: row.createdAt.toISOString(),
    businessProfile: row.businessProfile
      ? {
          id: row.businessProfile.id,
          businessName: row.businessProfile.businessName,
          businessCategory: row.businessProfile.businessCategory,
          customCategory: row.businessProfile.customCategory,
          includedServices: row.businessProfile.includedServices,
          businessPhone: row.businessProfile.businessPhone,
          country: row.businessProfile.country,
          city: row.businessProfile.city,
          provinceCode: row.businessProfile.provinceCode,
          province: row.businessProfile.province,
          regencyCode: row.businessProfile.regencyCode,
          regency: row.businessProfile.regency,
          districtCode: row.businessProfile.districtCode,
          district: row.businessProfile.district,
          postalCode: row.businessProfile.postalCode,
          businessAddress: row.businessProfile.businessAddress,
          website: row.businessProfile.website,
          instagramUrl: row.businessProfile.instagramUrl,
          facebookUrl: row.businessProfile.facebookUrl,
          tiktokUrl: row.businessProfile.tiktokUrl,
          youtubeUrl: row.businessProfile.youtubeUrl,
          priceRange: row.businessProfile.priceRange,
          referralSource: row.businessProfile.referralSource,
          referralDetail: row.businessProfile.referralDetail,
          verificationStatus: row.businessProfile.verificationStatus,
        }
      : null,
  };
}

class PrismaAuthRepository implements IAuthRepository {
  async findByIdentifier(identifier: string): Promise<AuthUserRecord | null> {
    const trimmed = identifier.trim();
    const isEmail = trimmed.includes('@');

    return prisma.user.findFirst({
      where: isEmail ? { email: trimmed.toLowerCase() } : { phone: trimmed },
      include: { businessProfile: { select: { verificationStatus: true } } },
    });
  }

  async findById(id: string): Promise<AuthUserRecord | null> {
    return prisma.user.findUnique({
      where: { id },
      include: { businessProfile: { select: { verificationStatus: true } } },
    });
  }

  async findProfileById(id: string): Promise<AuthUserWithProfile | null> {
    const row = await prisma.user.findUnique({
      where: { id },
      include: { businessProfile: true },
    });
    return mapUserWithProfile(row);
  }

  async findConflict(
    input: {
      username?: string;
      email?: string;
      phone?: string;
    },
    excludeUserId?: string,
    transaction?: Prisma.TransactionClient,
  ): Promise<'username' | 'email' | 'phone' | null> {
    const orConditions = [
      ...(input.username ? [{ username: input.username }] : []),
      ...(input.email ? [{ email: input.email.toLowerCase() }] : []),
      ...(input.phone ? [{ phone: input.phone }] : []),
    ];

    if (orConditions.length === 0) return null;

    const existing = await (transaction ?? prisma).user.findFirst({
      where: {
        OR: orConditions,
        ...(excludeUserId ? { NOT: { id: excludeUserId } } : {}),
      },
      select: {
        username: true,
        email: true,
        phone: true,
      },
    });

    if (!existing) return null;
    if (input.username && existing.username === input.username) return 'username';
    if (input.email && existing.email === input.email.toLowerCase()) return 'email';
    if (input.phone && existing.phone === input.phone) return 'phone';
    return null;
  }

  async create(
    input: CreateAuthUserInput,
    transaction?: Prisma.TransactionClient,
  ): Promise<AuthUserRecord> {
    return (transaction ?? prisma).user.create({
      data: {
        username: input.username,
        email: input.email.toLowerCase(),
        phone: input.phone,
        passwordHash: input.passwordHash,
        role: input.role,
        isActive: input.isActive,
        ...(input.businessProfile
          ? {
              businessProfile: {
                create: {
                  businessName: input.businessProfile.businessName,
                  businessCategory: input.businessProfile.businessCategory,
                  customCategory: input.businessProfile.customCategory,
                  includedServices: input.businessProfile.includedServices ?? [],
                  businessPhone: input.businessProfile.businessPhone,
                  country: input.businessProfile.country,
                  city: input.businessProfile.city,
                  provinceCode: input.businessProfile.provinceCode,
                  province: input.businessProfile.province,
                  regencyCode: input.businessProfile.regencyCode,
                  regency: input.businessProfile.regency,
                  districtCode: input.businessProfile.districtCode || null,
                  district: input.businessProfile.district || null,
                  postalCode: input.businessProfile.postalCode,
                  businessAddress: input.businessProfile.businessAddress,
                  website: input.businessProfile.website,
                  priceRange: input.businessProfile.priceRange,
                  referralSource: input.businessProfile.referralSource,
                  referralDetail: input.businessProfile.referralDetail,
                  dataCollectionConsent: input.businessProfile.dataCollectionConsent,
                  termsAcceptedAt: new Date(),
                  marketingOptIn: input.businessProfile.marketingOptIn ?? false,
                  ...(input.businessProfile.documents?.length
                    ? {
                        documents: {
                          create: input.businessProfile.documents.map((doc) => ({
                            documentType: doc.documentType,
                            fileName: doc.fileName,
                            fileUrl: doc.fileUrl,
                          })),
                        },
                      }
                    : {}),
                },
              },
            }
          : {}),
        ...(input.role === 'CLIENT_CORPORATE' && input.corporateOrganizationName
          ? {
              corporateOrganization: {
                create: { name: input.corporateOrganizationName },
              },
            }
          : {}),
      },
    });
  }

  async updateProfile(id: string, input: UpdateProfileInput): Promise<AuthUserWithProfile> {
    const updated = await prisma.user.update({
      where: { id },
      data: {
        ...(input.username !== undefined ? { username: input.username } : {}),
        ...(input.email !== undefined ? { email: input.email.toLowerCase() } : {}),
        ...(input.phone !== undefined ? { phone: input.phone } : {}),
        ...(input.businessProfile
          ? {
              businessProfile: {
                update: {
                  ...(input.businessProfile.businessName !== undefined
                    ? { businessName: input.businessProfile.businessName }
                    : {}),
                  ...(input.businessProfile.businessCategory !== undefined
                    ? { businessCategory: input.businessProfile.businessCategory }
                    : {}),
                  ...(input.businessProfile.customCategory !== undefined
                    ? { customCategory: input.businessProfile.customCategory }
                    : {}),
                  ...(input.businessProfile.includedServices !== undefined
                    ? { includedServices: input.businessProfile.includedServices }
                    : {}),
                  ...(input.businessProfile.businessPhone !== undefined
                    ? { businessPhone: input.businessProfile.businessPhone }
                    : {}),
                  ...(input.businessProfile.city !== undefined
                    ? { city: input.businessProfile.city }
                    : {}),
                  ...(input.businessProfile.postalCode !== undefined
                    ? { postalCode: input.businessProfile.postalCode }
                    : {}),
                  ...(input.businessProfile.businessAddress !== undefined
                    ? { businessAddress: input.businessProfile.businessAddress }
                    : {}),
                  ...(input.businessProfile.website !== undefined
                    ? { website: input.businessProfile.website }
                    : {}),
                  ...(input.businessProfile.instagramUrl !== undefined
                    ? { instagramUrl: input.businessProfile.instagramUrl }
                    : {}),
                  ...(input.businessProfile.facebookUrl !== undefined
                    ? { facebookUrl: input.businessProfile.facebookUrl }
                    : {}),
                  ...(input.businessProfile.tiktokUrl !== undefined
                    ? { tiktokUrl: input.businessProfile.tiktokUrl }
                    : {}),
                  ...(input.businessProfile.youtubeUrl !== undefined
                    ? { youtubeUrl: input.businessProfile.youtubeUrl }
                    : {}),
                },
              },
            }
          : {}),
      },
      include: { businessProfile: true },
    });

    return mapUserWithProfile(updated)!;
  }

  async listAllProfiles(): Promise<AuthUserWithProfile[]> {
    const rows = await prisma.user.findMany({
      include: { businessProfile: true },
      orderBy: { createdAt: 'desc' },
    });
    return rows
      .map((row) => mapUserWithProfile(row))
      .filter((item): item is AuthUserWithProfile => item !== null);
  }

  async updateBusinessVerification(
    userId: string,
    status: Extract<VerificationStatus, 'VERIFIED' | 'REJECTED'>,
    actorUserId: string,
    reason?: string
  ): Promise<boolean> {
    return prisma.$transaction(async (transaction) => {
      const profile = await transaction.businessProfile.findFirst({
        where: {
          userId,
          verificationStatus: 'PENDING',
          user: { is: { role: { in: ['VENDOR', 'PARTNER'] } } },
        },
        select: { id: true },
      });
      if (!profile) return false;

      const updated = await transaction.businessProfile.updateMany({
        where: { id: profile.id, verificationStatus: 'PENDING' },
        data: {
          verificationStatus: status,
          verifiedAt: status === 'VERIFIED' ? new Date() : null,
        },
      });
      if (updated.count !== 1) return false;

      await transaction.user.update({
        where: { id: userId },
        data: { isActive: status === 'VERIFIED' },
      });
      await transaction.adminAuditLog.create({
        data: {
          actorUserId,
          action: status === 'VERIFIED' ? 'BUSINESS_APPLICATION_APPROVED' : 'BUSINESS_APPLICATION_REJECTED',
          entityType: 'BUSINESS_PROFILE',
          entityId: profile.id,
          reason: reason ?? null,
          metadata: { from: 'PENDING', to: status },
        },
      });
      return true;
    });
  }
}

export const authRepository: IAuthRepository = new PrismaAuthRepository();
