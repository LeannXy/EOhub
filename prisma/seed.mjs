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
  await prisma.corporateInvoice.deleteMany();
  await prisma.corporateApproval.deleteMany();
  await prisma.corporatePortfolioItem.deleteMany();
  await prisma.corporateTeamMember.deleteMany();
  await prisma.corporateEvent.deleteMany();
  await prisma.corporateEventTemplate.deleteMany();
  await prisma.corporateOrganization.deleteMany();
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
      username: 'client_corporate',
      email: 'corporate@eohub.test',
      phone: '+6281200000002',
      role: 'CLIENT_CORPORATE',
      passwordHash: hashPassword('corporate12345'),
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
    {
      username: 'admin_anno',
      email: 'annosulistyanno@gmail.com',
      phone: '+6281200000999',
      role: 'ADMIN',
      passwordHash: hashPassword('admin12345'),
    },
    {
      username: 'admin_leann',
      email: 'khalifahid18@gmail.com',
      phone: '+6289506964531',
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

  const corporateUser = await prisma.user.findUniqueOrThrow({
    where: { email: 'corporate@eohub.test' },
    select: { id: true },
  });
  const organization = await prisma.corporateOrganization.create({
    data: {
      ownerId: corporateUser.id,
      name: 'PT Example Indonesia',
      templates: {
        create: [
          { name: 'Monthly Management Meeting', guestRange: '15–20 Pax', serviceLabel: 'Standard Catering', coverImage: '/images/landing/hero-corporate.jpg', budgetAmount: 45000000 },
          { name: 'Quarterly Townhall', guestRange: '100+ Pax', serviceLabel: 'Full A/V Setup', coverImage: '/images/landing/package-corporate.jpg', budgetAmount: 180000000 },
          { name: 'Annual Gathering', guestRange: '250 Pax', serviceLabel: 'Premium Venue', coverImage: '/images/landing/package-complete.jpg', budgetAmount: 325000000 },
          { name: 'Employee Training', guestRange: '30–50 Pax', serviceLabel: 'Snack Box', coverImage: '/images/landing/package-essential.jpg', budgetAmount: 85000000 },
        ],
      },
      team: {
        create: [
          { name: 'Andi Saputra', email: 'andi@example.co.id', roleTitle: 'Corporate Admin', department: 'General Affairs' },
          { name: 'Budi Wijaya', email: 'budi@example.co.id', roleTitle: 'Finance', department: 'Finance Dept' },
          { name: 'Citra Wulandari', email: 'citra@example.co.id', roleTitle: 'Event PIC', department: 'Marketing' },
        ],
      },
    },
    include: { templates: true },
  });

  const eventDates = [
    '2026-01-15', '2026-01-29', '2026-02-10', '2026-02-24', '2026-03-05', '2026-03-19',
    '2026-04-02', '2026-04-16', '2026-05-07', '2026-05-21', '2026-06-04', '2026-06-18',
    '2026-07-09', '2026-07-23', '2026-08-06', '2026-08-20', '2026-09-03', '2026-09-17',
    '2026-10-08', '2026-10-22', '2026-11-05', '2026-11-19', '2026-12-18', '2026-12-22',
  ];
  const seededEvents = await Promise.all(eventDates.map((date, index) => {
    const eventNames = ['Management Meeting', 'Product Workshop', 'Quarterly Review', 'Team Gathering'];
    const isUpcoming = index >= 22;
    return prisma.corporateEvent.create({
      data: {
        organizationId: organization.id,
        templateId: organization.templates[index % organization.templates.length].id,
        name: isUpcoming ? (index === 22 ? 'Annual Meeting' : 'Product Launch') : `${eventNames[index % eventNames.length]} ${index + 1}`,
        eventType: index % 2 === 0 ? 'Meeting' : 'Corporate Event',
        venue: isUpcoming ? (index === 22 ? 'Grand Ballroom' : 'Expo Center') : 'PT Example Indonesia Office',
        startsAt: new Date(`${date}T09:00:00+07:00`),
        guestCount: isUpcoming ? (index === 22 ? 120 : 250) : 25 + (index * 7) % 180,
        budgetAmount: 25000000 + (index * 12500000) % 125000000,
        status: isUpcoming ? 'PLANNED' : index > 19 ? 'IN_PROGRESS' : 'COMPLETED',
      },
    });
  }));

  await prisma.corporateEvent.create({
    data: {
      organizationId: organization.id,
      templateId: organization.templates[2].id,
      name: 'Employee Gathering',
      eventType: 'Corporate Event',
      venue: 'Resort & Spa',
      startsAt: new Date('2027-01-08T09:00:00+07:00'),
      guestCount: 250,
      budgetAmount: 325000000,
      status: 'PLANNED',
    },
  });

  await prisma.corporateInvoice.createMany({
    data: [
      { organizationId: organization.id, eventId: seededEvents[20].id, invoiceNumber: 'INV-CORP-2026-001', description: 'Annual Conference · Production & Venue', amount: 780000000, dueAt: new Date('2026-11-01T00:00:00Z'), issuedAt: new Date('2026-10-01T00:00:00Z'), status: 'PAID' },
      { organizationId: organization.id, eventId: seededEvents[21].id, invoiceNumber: 'INV-CORP-2026-002', description: 'Quarterly Townhall · Catering & AV', amount: 545000000, dueAt: new Date('2026-11-15T00:00:00Z'), issuedAt: new Date('2026-10-15T00:00:00Z'), status: 'PAID' },
      { organizationId: organization.id, eventId: seededEvents[22].id, invoiceNumber: 'INV-CORP-2026-003', description: 'Annual Meeting · Venue Deposit', amount: 125000000, dueAt: new Date('2026-12-15T00:00:00Z'), issuedAt: new Date('2026-11-10T00:00:00Z'), status: 'OUTSTANDING' },
    ],
  });

  await prisma.corporateApproval.createMany({
    data: [
      { organizationId: organization.id, eventId: seededEvents[22].id, title: 'Approve Annual Meeting Venue', requestedBy: 'Citra Wulandari', dueAt: new Date('2026-12-14T00:00:00Z') },
      { organizationId: organization.id, eventId: seededEvents[23].id, title: 'Review Product Launch Catering', requestedBy: 'Andi Saputra', dueAt: new Date('2026-12-17T00:00:00Z') },
      { organizationId: organization.id, eventId: seededEvents[22].id, title: 'Approve Annual Meeting AV Quote', requestedBy: 'Budi Wijaya', dueAt: new Date('2026-12-18T00:00:00Z') },
    ],
  });

  await prisma.corporatePortfolioItem.createMany({
    data: [
      { organizationId: organization.id, title: 'Leadership Townhall', eventType: 'Townhall', coverImage: '/images/landing/hero-corporate.jpg', summary: 'Townhall internal untuk seluruh divisi.', eventDate: new Date('2026-10-22T09:00:00+07:00') },
      { organizationId: organization.id, title: 'Annual Gathering', eventType: 'Gathering', coverImage: '/images/landing/package-complete.jpg', summary: 'Gathering tahunan bersama tim dan keluarga.', eventDate: new Date('2026-09-17T09:00:00+07:00') },
      { organizationId: organization.id, title: 'Employee Training', eventType: 'Training', coverImage: '/images/landing/package-essential.jpg', summary: 'Program pengembangan karyawan lintas departemen.', eventDate: new Date('2026-08-20T09:00:00+07:00') },
    ],
  });

  const vendorCount = accounts.filter((account) => account.role === 'VENDOR').length;
  const partnerCount = accounts.filter((account) => account.role === 'PARTNER').length;
  const clientCount = accounts.filter((account) => account.role === 'USER' || account.role === 'CLIENT_CORPORATE').length;
  const pendingCount = accounts.filter((account) => account.businessProfile?.verificationStatus === 'PENDING').length;
  const packageCount = await prisma.vendorPackage.count();

  console.log(`Reset database & seeded ${accounts.length} accounts: ${clientCount} clients (including 1 corporate demo), ${partnerCount} partners, ${vendorCount} vendors (${pendingCount} pending), and ${packageCount} packages.`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
