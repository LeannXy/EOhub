import { randomBytes, scryptSync } from 'node:crypto';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  const derivedKey = scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derivedKey}`;
}

async function main() {
  // Hapus seluruh data lama agar database bersih sebelum diisi data dummy baru
  await prisma.businessDocument.deleteMany();
  await prisma.businessProfile.deleteMany();
  await prisma.user.deleteMany();

  const accounts = [
    {
      username: 'client_eohub',
      email: 'client@eohub.test',
      phone: '+6281200000001',
      role: 'USER',
      passwordHash: hashPassword('client12345'),
    },
    {
      username: 'partner_allinone',
      email: 'partner@eohub.test',
      phone: '+6281200000002',
      role: 'PARTNER',
      passwordHash: hashPassword('partner12345'),
      businessProfile: {
        businessName: 'Harmoni Event Partner',
        businessCategory: 'All in One',
        customCategory: null,
        businessPhone: '+6281200000002',
        country: 'Indonesia',
        city: 'Jakarta Selatan',
        postalCode: '12190',
        businessAddress: 'Jl. Senopati No. 18, Kebayoran Baru, Jakarta Selatan',
        website: 'https://harmonipartner.eohub.test',
        priceRange: 'Rp 40.000.000 - Rp 80.000.000',
        referralSource: 'Dari media sosial kami',
        referralDetail: 'Instagram',
        dataCollectionConsent: true,
        termsAcceptedAt: new Date(),
        marketingOptIn: true,
        verificationStatus: 'VERIFIED',
      },
    },
    {
      username: 'vendor_catering',
      email: 'vendor@eohub.test',
      phone: '+6281200000003',
      role: 'VENDOR',
      passwordHash: hashPassword('vendor12345'),
      businessProfile: {
        businessName: 'Royal Catering Nusantara',
        businessCategory: 'Catering',
        customCategory: null,
        businessPhone: '+6281200000003',
        country: 'Indonesia',
        city: 'Bandung',
        postalCode: '40111',
        businessAddress: 'Jl. Dago No. 45, Bandung',
        website: 'https://royalcatering.eohub.test',
        priceRange: 'Di atas Rp 80.000.000',
        referralSource: 'Melalui iklan atau promosi kami',
        referralDetail: 'Google Ads',
        dataCollectionConsent: true,
        termsAcceptedAt: new Date(),
        marketingOptIn: true,
        verificationStatus: 'VERIFIED',
      },
    },
    {
      username: 'vendor_photobooth',
      email: 'photobooth@eohub.test',
      phone: '+6281200000004',
      role: 'VENDOR',
      passwordHash: hashPassword('vendor12345'),
      businessProfile: {
        businessName: 'Lensa 360 Studio',
        businessCategory: 'Lainnya',
        customCategory: 'Photobooth 360',
        businessPhone: '+6281200000004',
        country: 'Indonesia',
        city: 'Yogyakarta',
        postalCode: '55281',
        businessAddress: 'Jl. Kaliurang KM 6, Sleman, Yogyakarta',
        website: 'https://lensa360.eohub.test',
        priceRange: 'Di bawah Rp 40.000.000',
        referralSource: 'Dari vendor lain',
        referralDetail: null,
        dataCollectionConsent: true,
        termsAcceptedAt: new Date(),
        marketingOptIn: false,
        verificationStatus: 'PENDING',
      },
    },
    {
      username: 'admin_eohub',
      email: 'admin@eohub.test',
      phone: '+6281200000009',
      role: 'ADMIN',
      passwordHash: hashPassword('admin12345'),
    },
  ];

  for (const acc of accounts) {
    await prisma.user.create({
      data: {
        username: acc.username,
        email: acc.email,
        phone: acc.phone,
        role: acc.role,
        passwordHash: acc.passwordHash,
        isActive: true,
        ...(acc.businessProfile
          ? {
              businessProfile: {
                create: acc.businessProfile,
              },
            }
          : {}),
      },
    });
  }

  console.log('Reset database & seeded 5 fresh dummy accounts (USER, PARTNER, 2x VENDOR, ADMIN).');
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
