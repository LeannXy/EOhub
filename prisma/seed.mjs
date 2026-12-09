import { randomBytes, scryptSync } from 'node:crypto';
import { PrismaClient } from '@prisma/client';
import nextEnv from '@next/env';

nextEnv.loadEnvConfig(process.cwd(), process.env.NODE_ENV !== 'production');

const prisma = new PrismaClient();

function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  const derivedKey = scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derivedKey}`;
}

async function main() {
  // Hapus seluruh data lama agar database bersih sebelum diisi data dummy baru
  await prisma.adminAuditLog.deleteMany();
  await prisma.packageOrderMessage.deleteMany();
  await prisma.packageOrder.deleteMany();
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
      username: 'vendor_catering',
      email: 'vendor@eohub.test',
      phone: '+6281200000003',
      role: 'VENDOR',
      passwordHash: hashPassword('vendor12345'),
      businessProfile: {
        businessName: 'Royal Catering Nusantara',
        businessCategory: 'Catering',
        customCategory: null,
        includedServices: ['Catering'],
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
            {
              name: 'Paket Wedding Buffet Premium',
              category: 'Catering',
              thumbnailUrl: '/images/packages/ai-catering.svg',
              description: 'Prasmanan premium dengan menu pilihan untuk resepsi pernikahan.',
              price: 68000000,
              capacity: 500,
              contents: ['16 pilihan menu', '4 gubukan', 'Pramusaji dan koordinator', 'Peralatan saji premium'],
              isActive: true,
            },
            {
              name: 'Paket Lunch Box Korporat',
              category: 'Catering',
              thumbnailUrl: '/images/packages/ai-catering.svg',
              description: 'Paket makan siang praktis untuk rapat, pelatihan, dan acara perusahaan.',
              price: 12500000,
              capacity: 150,
              contents: ['Menu nasi dan lauk', 'Snack box', 'Air mineral', 'Pengantaran area Bandung'],
              isActive: true,
            },
            {
              name: 'Paket Stall Jajanan Nusantara',
              category: 'Catering',
              thumbnailUrl: '/images/packages/ai-catering.svg',
              description: 'Aneka jajanan tradisional untuk melengkapi resepsi dan gathering.',
              price: 16500000,
              capacity: 250,
              contents: ['4 pilihan stall', 'Pramusaji', 'Peralatan penyajian', 'Setup dan pembersihan area'],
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
        includedServices: ['Photobooth'],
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
            {
              name: 'Photobooth Print Corner',
              category: 'Photobooth',
              thumbnailUrl: '/images/packages/ai-photobooth-360.svg',
              description: 'Studio foto instan dengan cetak foto untuk kenang-kenangan tamu.',
              price: 5500000,
              capacity: 300,
              contents: ['Backdrop tematik', 'Fotografer dan operator', 'Cetak foto 4R', 'Galeri digital acara'],
              isActive: true,
            },
            {
              name: 'Photobooth Glam Studio',
              category: 'Photobooth',
              thumbnailUrl: '/images/packages/ai-photobooth-360.svg',
              description: 'Booth foto bergaya studio dengan pencahayaan profesional dan properti.',
              price: 7200000,
              capacity: 350,
              contents: ['Kamera profesional', 'Lighting studio', 'Properti foto', 'Cetak foto tanpa batas selama 4 jam'],
              isActive: true,
            },
            {
              name: 'Photobooth Digital Brand Activation',
              category: 'Photobooth',
              thumbnailUrl: '/images/packages/ai-photobooth-360.svg',
              description: 'Aktivasi digital dengan template foto dan pengumpulan leads bermerek.',
              price: 9500000,
              capacity: 500,
              contents: ['Template sesuai brand', 'QR berbagi foto', 'Operator dan perangkat', 'Laporan engagement dasar'],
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
        includedServices: ['Dekorasi & Florist'],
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
            {
              name: 'Dekorasi Engagement Garden',
              category: 'Dekorasi & Florist',
              thumbnailUrl: '/images/packages/ai-decoration.svg',
              description: 'Dekorasi lamaran bernuansa taman dengan rangkaian bunga dan meja utama.',
              price: 14500000,
              capacity: 120,
              contents: ['Backdrop lamaran', 'Rangkaian bunga', 'Meja dan kursi keluarga', 'Instalasi dan pembongkaran'],
              isActive: true,
            },
            {
              name: 'Dekorasi Intimate Wedding',
              category: 'Dekorasi & Florist',
              thumbnailUrl: '/images/packages/ai-decoration.svg',
              description: 'Dekorasi hangat untuk resepsi intimate dengan penataan area tamu.',
              price: 28500000,
              capacity: 220,
              contents: ['Backdrop pelaminan', 'Dekorasi meja tamu', 'Bunga segar pilihan', 'Tim instalasi'],
              isActive: true,
            },
            {
              name: 'Dekorasi Gala Dinner',
              category: 'Dekorasi & Florist',
              thumbnailUrl: '/images/packages/ai-decoration.svg',
              description: 'Penataan panggung dan meja untuk gala dinner serta acara apresiasi perusahaan.',
              price: 42000000,
              capacity: 400,
              contents: ['Backdrop panggung', 'Centerpiece meja', 'Area photo wall', 'Penyesuaian warna brand'],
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

  accounts.push(
    {
      username: 'partner_harmoni',
      email: 'partner.harmoni@eohub.test',
      phone: '+6281200000010',
      role: 'PARTNER',
      passwordHash: hashPassword('partner12345'),
      businessProfile: {
        businessName: 'Harmoni Creative Partner',
        businessCategory: 'All in One',
        customCategory: null,
        includedServices: ['Dekorasi', 'Entertainment'],
        businessPhone: '+6281200000010',
        country: 'Indonesia',
        city: 'Surabaya',
        postalCode: '60231',
        businessAddress: 'Jl. Darmo No. 28, Surabaya',
        website: 'https://harmoni.eohub.test',
        priceRange: 'Rp 40.000.000 - Rp 80.000.000',
        referralSource: 'Referensi mitra',
        referralDetail: null,
        dataCollectionConsent: true,
        termsAcceptedAt: new Date(),
        marketingOptIn: true,
        verificationStatus: 'VERIFIED',
        verifiedAt: new Date(),
      },
    },
    {
      username: 'partner_gala',
      email: 'partner.gala@eohub.test',
      phone: '+6281200000011',
      role: 'PARTNER',
      passwordHash: hashPassword('partner12345'),
      businessProfile: {
        businessName: 'Gala Mandiri Partner',
        businessCategory: 'All in One',
        customCategory: null,
        includedServices: ['Venue', 'Production'],
        businessPhone: '+6281200000011',
        country: 'Indonesia',
        city: 'Jakarta',
        postalCode: '10110',
        businessAddress: 'Jl. Sudirman No. 88, Jakarta',
        website: 'https://galamandiri.eohub.test',
        priceRange: 'Di atas Rp 80.000.000',
        referralSource: 'Dari media sosial kami',
        referralDetail: 'LinkedIn',
        dataCollectionConsent: true,
        termsAcceptedAt: new Date(),
        marketingOptIn: true,
        verificationStatus: 'VERIFIED',
        verifiedAt: new Date(),
      },
    },
    {
      username: 'vendor_pending_sound',
      email: 'vendor.pending.sound@eohub.test',
      phone: '+6281200001999',
      role: 'VENDOR',
      passwordHash: hashPassword('vendor12345'),
      businessProfile: {
        businessName: 'Suara Nuansa Production',
        businessCategory: 'Entertainment',
        customCategory: 'Sound & Lighting',
        includedServices: ['Sound System', 'Lighting'],
        businessPhone: '+6281200001999',
        country: 'Indonesia',
        city: 'Jakarta',
        postalCode: '10110',
        businessAddress: 'Jl. Gatot Subroto No. 77, Jakarta',
        website: null,
        priceRange: 'Rp 20.000.000 - Rp 40.000.000',
        referralSource: 'Dari media sosial kami',
        referralDetail: 'Instagram',
        dataCollectionConsent: true,
        termsAcceptedAt: new Date(),
        marketingOptIn: false,
        verificationStatus: 'PENDING',
      },
    },
    {
      username: 'vendor_pending_florist',
      email: 'vendor.pending.florist@eohub.test',
      phone: '+6281200002000',
      role: 'VENDOR',
      passwordHash: hashPassword('vendor12345'),
      businessProfile: {
        businessName: 'Bunga Biru Florist',
        businessCategory: 'Dekorasi & Florist',
        customCategory: null,
        includedServices: ['Florist'],
        businessPhone: '+6281200002000',
        country: 'Indonesia',
        city: 'Bandung',
        postalCode: '40111',
        businessAddress: 'Jl. Riau No. 15, Bandung',
        website: null,
        priceRange: 'Di bawah Rp 20.000.000',
        referralSource: 'Dari iklan EOHub',
        referralDetail: null,
        dataCollectionConsent: true,
        termsAcceptedAt: new Date(),
        marketingOptIn: false,
        verificationStatus: 'PENDING',
      },
    },
  );

  for (const acc of accounts) {
    if (acc.businessProfile?.packages?.create) {
      acc.businessProfile.packages.create = acc.businessProfile.packages.create.slice(0, 3);
    }
  }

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

  const vendorCount = accounts.filter((account) => account.role === 'VENDOR').length;
  const partnerCount = accounts.filter((account) => account.role === 'PARTNER').length;
  const clientCount = accounts.filter((account) => account.role === 'USER').length;
  const pendingCount = accounts.filter((account) => account.businessProfile?.verificationStatus === 'PENDING').length;
  const packageCount = await prisma.vendorPackage.count();

  console.log(`Reset database & seeded ${accounts.length} accounts: ${clientCount} client, ${partnerCount} partners, ${vendorCount} vendors (${pendingCount} pending), and ${packageCount} packages.`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
