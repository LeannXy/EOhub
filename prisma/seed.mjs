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

function buildVendorPackages(templates, vendorNumber, packageCount = 10) {
  return Array.from({ length: packageCount }, (_, index) => {
    const template = templates[index % templates.length];
    const keepOriginalName = vendorNumber <= 3 && index < templates.length;
    const suffix = `Vendor ${String(vendorNumber).padStart(3, '0')} - Paket ${String(index + 1).padStart(2, '0')}`;

    return {
      ...template,
      name: keepOriginalName ? template.name : `${template.name} (${suffix})`,
      price: Math.round(template.price * (1 + ((vendorNumber + index) % 7) * 0.035)),
      contents: [...template.contents],
    };
  });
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
        includedServices: [],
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

  const verifiedVendorTemplates = accounts.filter((account) => account.role === 'VENDOR');
  const locations = [
    ['Jakarta', 'DKI Jakarta', '10110'],
    ['Bandung', 'Jawa Barat', '40111'],
    ['Yogyakarta', 'DI Yogyakarta', '55281'],
    ['Surabaya', 'Jawa Timur', '60231'],
    ['Semarang', 'Jawa Tengah', '50134'],
    ['Denpasar', 'Bali', '80119'],
    ['Medan', 'Sumatera Utara', '20111'],
    ['Makassar', 'Sulawesi Selatan', '90111'],
    ['Malang', 'Jawa Timur', '65119'],
    ['Bogor', 'Jawa Barat', '16111'],
  ];

  for (const [index, account] of verifiedVendorTemplates.entries()) {
    account.businessProfile.packages.create = buildVendorPackages(
      account.businessProfile.packages.create,
      index + 1,
    );
  }

  // 50 vendor terverifikasi x 10 paket = 500 paket untuk pengujian katalog.
  for (let vendorNumber = verifiedVendorTemplates.length + 1; vendorNumber <= 50; vendorNumber += 1) {
    const templateIndex = (vendorNumber - verifiedVendorTemplates.length - 1) % verifiedVendorTemplates.length;
    const template = verifiedVendorTemplates[templateIndex];
    const location = locations[(vendorNumber - 1) % locations.length];
    const phoneSuffix = String(vendorNumber).padStart(3, '0');
    const account = {
      username: `vendor_demo_${phoneSuffix}`,
      email: `vendor${phoneSuffix}@eohub.test`,
      phone: `+6281200001${phoneSuffix}`,
      role: 'VENDOR',
      passwordHash: hashPassword('vendor12345'),
      businessProfile: {
        ...template.businessProfile,
        businessName: `${template.businessProfile.businessName} Demo ${phoneSuffix}`,
        businessPhone: `+6281200001${phoneSuffix}`,
        country: 'Indonesia',
        city: location[0],
        postalCode: location[2],
        businessAddress: `Jl. Contoh Acara No. ${vendorNumber}, ${location[0]}`,
        website: `https://vendor-${phoneSuffix}.eohub.test`,
        verificationStatus: 'VERIFIED',
        verifiedAt: new Date(),
        packages: {
          create: buildVendorPackages(
            template.businessProfile.packages.create,
            vendorNumber,
          ),
        },
      },
    };
    accounts.push(account);
  }

  const pendingVendorTemplate = verifiedVendorTemplates[0];
  const pendingBusinessProfile = Object.fromEntries(
    Object.entries(pendingVendorTemplate.businessProfile).filter(([key]) => key !== 'packages'),
  );
  accounts.push({
    username: 'vendor_pending_demo',
    email: 'vendor.pending@eohub.test',
    phone: '+6281200001999',
    role: 'VENDOR',
    passwordHash: hashPassword('vendor12345'),
    businessProfile: {
      ...pendingBusinessProfile,
      businessName: 'Vendor Demo Menunggu Verifikasi',
      businessPhone: '+6281200001999',
      city: 'Jakarta',
      postalCode: '10110',
      verificationStatus: 'PENDING',
      verifiedAt: null,
    },
  });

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

  console.log(`Reset database & seeded ${accounts.length} accounts (${accounts.filter((account) => account.role === 'VENDOR').length} vendors, including 1 pending).`);
  console.log('Seeded 500 vendor service packages across 50 verified vendor accounts (10 each).');
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
