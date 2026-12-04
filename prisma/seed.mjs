import { randomBytes, scryptSync } from 'node:crypto';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  const derivedKey = scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derivedKey}`;
}

async function main() {
  const accounts = [
    {
      username: 'user_demo',
      email: 'user@eohub.test',
      phone: '081111111101',
      role: 'USER',
      passwordHash: hashPassword('user12345'),
    },
    {
      username: 'partner_demo',
      email: 'partner@eohub.test',
      phone: '081111111102',
      role: 'PARTNER',
      passwordHash: hashPassword('partner12345'),
      businessProfile: {
        businessName: 'Partner Kreatif Demo',
        businessCategory: 'Event Crew & Talent',
        businessAddress: 'Jl. Merdeka No. 10, Bandung',
        legalType: 'PERORANGAN',
        nibNumber: '1234567890123',
        verificationStatus: 'VERIFIED',
        documents: [
          {
            documentType: 'KTP',
            fileName: 'ktp-partner-demo.pdf',
            fileUrl: 'https://storage.eohub.local/docs/ktp-partner-demo.pdf',
          },
        ],
      },
    },
    {
      username: 'vendor_demo',
      email: 'vendor@eohub.test',
      phone: '081111111103',
      role: 'VENDOR',
      passwordHash: hashPassword('vendor12345'),
      businessProfile: {
        businessName: 'Vendor Dekorasi Demo',
        businessCategory: 'Dekorasi & Lighting',
        businessAddress: 'Jl. Sudirman No. 25, Jakarta',
        legalType: 'CV',
        nibNumber: '9876543210987',
        npwpNumber: '01.234.567.8-901.000',
        verificationStatus: 'VERIFIED',
        documents: [
          {
            documentType: 'NIB',
            fileName: 'nib-vendor-demo.pdf',
            fileUrl: 'https://storage.eohub.local/docs/nib-vendor-demo.pdf',
          },
        ],
      },
    },
    {
      username: 'admin_demo',
      email: 'admin@eohub.test',
      phone: '081111111104',
      role: 'ADMIN',
      passwordHash: hashPassword('admin12345'),
    },
  ];

  for (const acc of accounts) {
    await prisma.user.upsert({
      where: { email: acc.email },
      update: {},
      create: {
        username: acc.username,
        email: acc.email,
        phone: acc.phone,
        role: acc.role,
        passwordHash: acc.passwordHash,
        isActive: true,
        ...(acc.businessProfile
          ? {
              businessProfile: {
                create: {
                  businessName: acc.businessProfile.businessName,
                  businessCategory: acc.businessProfile.businessCategory,
                  businessAddress: acc.businessProfile.businessAddress,
                  legalType: acc.businessProfile.legalType,
                  nibNumber: acc.businessProfile.nibNumber,
                  npwpNumber: acc.businessProfile.npwpNumber,
                  verificationStatus: acc.businessProfile.verificationStatus,
                  documents: {
                    create: acc.businessProfile.documents,
                  },
                },
              },
            }
          : {}),
      },
    });
  }

  console.log('Seeded 4 demo accounts (USER, PARTNER, VENDOR, ADMIN).');
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
