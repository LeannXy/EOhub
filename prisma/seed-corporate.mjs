import { randomBytes, scryptSync } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { PrismaClient } from '@prisma/client';
import nextEnv from '@next/env';

nextEnv.loadEnvConfig(process.cwd(), process.env.NODE_ENV !== 'production');

export function hashCorporatePassword(password) {
  const salt = randomBytes(16).toString('hex');
  const derivedKey = scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derivedKey}`;
}

export async function seedCorporateWorkspace(prisma) {
  const user = await prisma.user.upsert({
    where: { email: 'corporate@eohub.test' },
    update: {
      username: 'client_corporate',
      phone: '+6281200000002',
      role: 'CLIENT_CORPORATE',
      passwordHash: hashCorporatePassword('corporate12345'),
      isActive: true,
    },
    create: {
      username: 'client_corporate',
      email: 'corporate@eohub.test',
      phone: '+6281200000002',
      role: 'CLIENT_CORPORATE',
      passwordHash: hashCorporatePassword('corporate12345'),
      isActive: true,
    },
  });

  await prisma.$transaction(async (transaction) => {
    await transaction.corporateOrganization.deleteMany({ where: { ownerId: user.id } });
    const organization = await transaction.corporateOrganization.create({
      data: {
        ownerId: user.id,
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
    const eventNames = ['Management Meeting', 'Product Workshop', 'Quarterly Review', 'Team Gathering'];
    const events = await Promise.all(eventDates.map((date, index) => {
      const isUpcoming = index >= 22;
      return transaction.corporateEvent.create({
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
    const nextYearEvent = await transaction.corporateEvent.create({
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

    await transaction.corporateInvoice.createMany({
      data: [
        { organizationId: organization.id, eventId: events[20].id, invoiceNumber: 'INV-CORP-2026-001', description: 'Annual Conference · Production & Venue', amount: 780000000, dueAt: new Date('2026-11-01T00:00:00Z'), issuedAt: new Date('2026-10-01T00:00:00Z'), status: 'PAID' },
        { organizationId: organization.id, eventId: events[21].id, invoiceNumber: 'INV-CORP-2026-002', description: 'Quarterly Townhall · Catering & AV', amount: 545000000, dueAt: new Date('2026-11-15T00:00:00Z'), issuedAt: new Date('2026-10-15T00:00:00Z'), status: 'PAID' },
        { organizationId: organization.id, eventId: events[22].id, invoiceNumber: 'INV-CORP-2026-003', description: 'Annual Meeting · Venue Deposit', amount: 125000000, dueAt: new Date('2026-12-15T00:00:00Z'), issuedAt: new Date('2026-11-10T00:00:00Z'), status: 'OUTSTANDING' },
      ],
    });

    await transaction.corporateApproval.createMany({
      data: [
        { organizationId: organization.id, eventId: events[22].id, title: 'Approve Annual Meeting Venue', requestedBy: 'Citra Wulandari', dueAt: new Date('2026-12-14T00:00:00Z') },
        { organizationId: organization.id, eventId: events[23].id, title: 'Review Product Launch Catering', requestedBy: 'Andi Saputra', dueAt: new Date('2026-12-17T00:00:00Z') },
        { organizationId: organization.id, eventId: events[22].id, title: 'Approve Annual Meeting AV Quote', requestedBy: 'Budi Wijaya', dueAt: new Date('2026-12-18T00:00:00Z') },
      ],
    });

    await transaction.corporatePortfolioItem.createMany({
      data: [
        { organizationId: organization.id, title: 'Leadership Townhall', eventType: 'Townhall', coverImage: '/images/landing/hero-corporate.jpg', summary: 'Townhall internal untuk seluruh divisi.', eventDate: new Date('2026-10-22T09:00:00+07:00') },
        { organizationId: organization.id, title: 'Annual Gathering', eventType: 'Gathering', coverImage: '/images/landing/package-complete.jpg', summary: 'Gathering tahunan bersama tim dan keluarga.', eventDate: new Date('2026-09-17T09:00:00+07:00') },
        { organizationId: organization.id, title: 'Employee Training', eventType: 'Training', coverImage: '/images/landing/package-essential.jpg', summary: 'Program pengembangan karyawan lintas departemen.', eventDate: new Date('2026-08-20T09:00:00+07:00') },
      ],
    });

    return { organization, nextYearEvent };
  });

  console.log('Seeded corporate demo: corporate@eohub.test / corporate12345');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const prisma = new PrismaClient();
  seedCorporateWorkspace(prisma)
    .catch((error) => {
      console.error(error);
      process.exitCode = 1;
    })
    .finally(async () => prisma.$disconnect());
}
