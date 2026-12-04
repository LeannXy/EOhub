import { prisma } from '@/server/lib/prisma';
import type { AuthUserRecord, BusinessProfileInput, RegisterableRole } from '@/types/auth';

export interface CreateAuthUserInput {
  username: string;
  email: string;
  phone: string;
  passwordHash: string;
  role: RegisterableRole;
  isActive: boolean;
  businessProfile?: BusinessProfileInput;
}

export interface IAuthRepository {
  findByIdentifier(identifier: string): Promise<AuthUserRecord | null>;
  findById(id: string): Promise<AuthUserRecord | null>;
  findConflict(input: {
    username: string;
    email: string;
    phone: string;
  }): Promise<'username' | 'email' | 'phone' | null>;
  create(input: CreateAuthUserInput): Promise<AuthUserRecord>;
}

class PrismaAuthRepository implements IAuthRepository {
  async findByIdentifier(identifier: string): Promise<AuthUserRecord | null> {
    const trimmed = identifier.trim();
    const isEmail = trimmed.includes('@');

    const user = await prisma.user.findFirst({
      where: isEmail ? { email: trimmed.toLowerCase() } : { phone: trimmed },
    });

    return user;
  }

  async findById(id: string): Promise<AuthUserRecord | null> {
    return prisma.user.findUnique({ where: { id } });
  }

  async findConflict(input: {
    username: string;
    email: string;
    phone: string;
  }): Promise<'username' | 'email' | 'phone' | null> {
    const existing = await prisma.user.findFirst({
      where: {
        OR: [
          { username: input.username },
          { email: input.email.toLowerCase() },
          { phone: input.phone },
        ],
      },
      select: {
        username: true,
        email: true,
        phone: true,
      },
    });

    if (!existing) return null;
    if (existing.username === input.username) return 'username';
    if (existing.email === input.email.toLowerCase()) return 'email';
    if (existing.phone === input.phone) return 'phone';
    return null;
  }

  async create(input: CreateAuthUserInput): Promise<AuthUserRecord> {
    return prisma.user.create({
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
                  businessAddress: input.businessProfile.businessAddress,
                  description: input.businessProfile.description,
                  legalType: input.businessProfile.legalType,
                  nibNumber: input.businessProfile.nibNumber,
                  npwpNumber: input.businessProfile.npwpNumber,
                  documents: {
                    create: input.businessProfile.documents.map((doc) => ({
                      documentType: doc.documentType,
                      fileName: doc.fileName,
                      fileUrl: doc.fileUrl,
                    })),
                  },
                },
              },
            }
          : {}),
      },
    });
  }
}

export const authRepository: IAuthRepository = new PrismaAuthRepository();
