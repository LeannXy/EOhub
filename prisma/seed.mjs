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
  await prisma.vendorPackage.deleteMany();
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
        verifiedAt: new Date(),
        packages: {
          create: [
            {
              name: 'Paket Prasmanan Nusantara',
              category: 'Catering',
              thumbnailUrl: '/images/packages/ai-catering.svg',
              description: 'Sajian prasmanan menu Nusantara untuk acara keluarga dan korporat.',
              price: 45000000,
              capacity: 300,
              contents: ['12 pilihan menu', '2 gubukan', 'Pramusaji', 'Peralatan prasmanan'],
              isActive: true,
            },
            {
              name: 'Paket Intimate Gathering',
              category: 'Catering',
              thumbnailUrl: '/images/packages/ai-catering.svg',
              description: 'Layanan hidangan praktis untuk perayaan intimate dan gathering kantor.',
              price: 22000000,
              capacity: 120,
              contents: ['8 pilihan menu', '1 gubukan', 'Pramusaji', 'Peralatan makan'],
              isActive: true,
            },
            {
              name: 'Paket Coffee Break',
              category: 'Catering',
              thumbnailUrl: '/images/packages/ai-catering.svg',
              description: 'Kudapan dan minuman untuk seminar, rapat, serta konferensi.',
              price: 8500000,
              capacity: 100,
              contents: ['3 pilihan kudapan', 'Kopi dan teh', 'Air mineral', 'Meja saji'],
              isActive: true,
            },
          ],
        },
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
        verificationStatus: 'VERIFIED',
        packages: {
          create: [
            {
              name: 'Photobooth 360 Signature',
              category: 'Photobooth 360',
              thumbnailUrl: '/images/packages/ai-photobooth-360.svg',
              description: 'Pengalaman video 360 dengan operator untuk resepsi dan acara brand.',
              price: 6500000,
              capacity: 250,
              contents: ['Booth 360 dan kamera', 'Operator acara', 'Video digital', 'Overlay nama acara'],
              isActive: true,
            },
            {
              name: 'Photobooth 360 Mini',
              category: 'Photobooth 360',
              thumbnailUrl: '/images/packages/ai-photobooth-360.svg',
              description: 'Setup ringkas untuk acara intimate dengan hasil video siap dibagikan.',
              price: 4200000,
              capacity: 120,
              contents: ['Booth 360 mini', 'Operator acara', 'Video digital', 'Properti foto'],
              isActive: true,
            },
            {
              name: 'Photobooth 360 Corporate',
              category: 'Photobooth 360',
              thumbnailUrl: '/images/packages/ai-photobooth-360.svg',
              description: 'Aktivasi photobooth 360 dengan branding untuk kebutuhan perusahaan.',
              price: 8500000,
              capacity: 400,
              contents: ['Booth 360 premium', '2 operator', 'Overlay dan logo brand', 'Rekap video digital'],
              isActive: true,
            },
          ],
        },
      },
    },
    {
      username: 'vendor_dekorasi',
      email: 'dekorasi@eohub.test',
      phone: '+6281200000005',
      role: 'VENDOR',
      passwordHash: hashPassword('vendor12345'),
      businessProfile: {
        businessName: 'Ruang Rona Decoration',
        businessCategory: 'Dekorasi',
        customCategory: null,
        businessPhone: '+6281200000005',
        country: 'Indonesia',
        city: 'Jakarta Selatan',
        postalCode: '12560',
        businessAddress: 'Jl. Cilandak KKO No. 12, Jakarta Selatan',
        website: 'https://ruangrona.eohub.test',
        priceRange: 'Rp 40.000.000 - Rp 80.000.000',
        referralSource: 'Dari media sosial kami',
        referralDetail: 'Instagram',
        dataCollectionConsent: true,
        termsAcceptedAt: new Date(),
        marketingOptIn: true,
        verificationStatus: 'VERIFIED',
        verifiedAt: new Date(),
        packages: {
          create: [
            {
              name: 'Dekorasi Akad Minimalis',
              category: 'Dekorasi',
              thumbnailUrl: '/images/packages/ai-decoration.svg',
              description: 'Dekorasi akad bernuansa hangat dengan detail bunga dan backdrop minimalis.',
              price: 18000000,
              capacity: 150,
              contents: ['Backdrop akad', 'Bunga artificial premium', 'Kursi pengantin', 'Meja akad'],
              isActive: true,
            },
            {
              name: 'Dekorasi Resepsi Garden',
              category: 'Dekorasi',
              thumbnailUrl: '/images/packages/ai-decoration.svg',
              description: 'Dekorasi resepsi bernuansa garden untuk acara indoor maupun semi-outdoor.',
              price: 52000000,
              capacity: 500,
              contents: ['Pelaminan garden', 'Dekorasi area penerima tamu', 'Bunga segar pilihan', 'Instalasi dan pembongkaran'],
              isActive: true,
            },
            {
              name: 'Dekorasi Corporate Stage',
              category: 'Dekorasi',
              thumbnailUrl: '/images/packages/ai-decoration.svg',
              description: 'Panggung dan area acara perusahaan dengan warna yang dapat disesuaikan brand.',
              price: 35000000,
              capacity: 350,
              contents: ['Backdrop panggung', 'Dekorasi meja registrasi', 'Rangkaian bunga', 'Penyesuaian warna brand'],
              isActive: true,
            },
          ],
        },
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
        isActive: acc.businessProfile?.verificationStatus !== 'PENDING',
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

  console.log('Reset database & seeded 6 dummy accounts (USER, PARTNER, 3x VENDOR, ADMIN).');
  console.log('Seeded 9 vendor service packages across 3 vendor accounts.');
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
