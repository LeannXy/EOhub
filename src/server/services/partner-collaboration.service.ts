import 'server-only';
import { prisma } from '@/server/lib/prisma';

export const COLLABORATION_AGREEMENT_VERSION = 'EOHUB-COLLAB-1.0';
export const PACKAGE_AGREEMENT_VERSION = 'EOHUB-PACKAGE-1.0';

export const COLLABORATION_AGREEMENT =
  'Saya memahami bahwa permintaan ini memulai proses kerja sama di EOHub. Ruang lingkup, tanggung jawab, jadwal, pembatalan, dan pembayaran untuk setiap pekerjaan perlu disepakati dengan jelas oleh kedua pihak. Persetujuan ini bukan pengganti kontrak tertulis yang ditandatangani para pihak.';

function packageAgreement(vendorName: string, partnerName: string, vendorPackage: { name: string; price: number; depositPercentage: number }, partnerPackage: { name: string; price: number; depositPercentage: number }) {
  const vendorDeposit = Math.round(vendorPackage.price * vendorPackage.depositPercentage / 100);
  const partnerDeposit = Math.round(partnerPackage.price * partnerPackage.depositPercentage / 100);
  return `Saya menyetujui ${partnerName} (${partnerPackage.name}) menjadi bagian dari ${vendorName} (${vendorPackage.name}). Harga vendor Rp${vendorPackage.price} dan harga paket partner Rp${partnerPackage.price}; total Rp${vendorPackage.price + partnerPackage.price}. DP dihitung terpisah: vendor Rp${vendorDeposit} (${vendorPackage.depositPercentage}%) + partner Rp${partnerDeposit} (${partnerPackage.depositPercentage}%) = Rp${vendorDeposit + partnerDeposit}. Perubahan harga atau ruang lingkup harus disetujui kembali oleh para pihak.`;
}

export class PartnerCollaborationError extends Error {}

export async function listPartnerCollaborationDashboard(profileId: string, role: 'VENDOR' | 'PARTNER') {
  const [collaborations, inclusions, ownPackages] = await Promise.all([
    prisma.partnerCollaboration.findMany({
      where: { OR: [{ requesterProfileId: profileId }, { inviteeProfileId: profileId }] },
      include: {
        requester: { select: { id: true, businessName: true, user: { select: { username: true } } } },
        invitee: { select: { id: true, businessName: true, user: { select: { username: true } } } },
      },
      orderBy: [{ updatedAt: 'desc' }, { id: 'asc' }],
      take: 100,
    }),
    prisma.partnerPackageInclusion.findMany({
      where: role === 'VENDOR' ? { vendorProfileId: profileId } : { partnerProfileId: profileId },
      include: {
        vendorProfile: { select: { businessName: true } },
        partnerProfile: { select: { businessName: true } },
        vendorPackage: { select: { id: true, name: true, price: true, depositPercentage: true } },
        partnerPackage: { select: { id: true, name: true, price: true, depositPercentage: true } },
      },
      orderBy: [{ updatedAt: 'desc' }, { id: 'asc' }],
      take: 200,
    }),
    prisma.vendorPackage.findMany({
      where: { businessProfileId: profileId, isActive: true },
      select: { id: true, name: true, price: true, depositPercentage: true },
      orderBy: [{ name: 'asc' }, { id: 'asc' }],
    }),
  ]);

  const linkedProfileIds = collaborations
    .filter((item) => item.status === 'ACTIVE')
    .map((item) => item.requesterProfileId === profileId ? item.inviteeProfileId : item.requesterProfileId);
  const availablePartnerPackages = role === 'VENDOR' && linkedProfileIds.length
    ? await prisma.vendorPackage.findMany({
        where: {
          businessProfileId: { in: linkedProfileIds },
          isActive: true,
          businessProfile: {
            is: {
              verificationStatus: 'VERIFIED',
              user: { is: { role: 'PARTNER', isActive: true } },
            },
          },
        },
        select: {
          id: true,
          name: true,
          price: true,
          depositPercentage: true,
          businessProfile: { select: { id: true, businessName: true } },
        },
        orderBy: [{ name: 'asc' }, { id: 'asc' }],
      })
    : [];

  return {
    collaborations: collaborations.map((item) => ({
      id: item.id,
      status: item.status,
      agreementText: item.agreementText,
      createdAt: item.createdAt.toISOString(),
      isRequester: item.requesterProfileId === profileId,
      canRespond: item.status === 'PENDING' && item.inviteeProfileId === profileId,
      canTerminate: item.status === 'ACTIVE',
      requester: item.requester,
      invitee: item.invitee,
      otherParty: item.requesterProfileId === profileId ? item.invitee : item.requester,
    })),
    inclusions: inclusions.map((item) => ({
      id: item.id,
      status: item.status,
      agreementText: item.agreementText,
      createdAt: item.createdAt.toISOString(),
      canRespond: role === 'PARTNER' && item.status === 'PENDING',
      canRemove: item.status === 'ACTIVE',
      vendorName: item.vendorProfile.businessName,
      partnerName: item.partnerProfile.businessName,
      vendorPackage: {
        ...item.vendorPackage,
        name: item.vendorPackageName,
        price: item.vendorPackagePrice,
        depositPercentage: item.vendorDepositPercentage,
      },
      partnerPackage: {
        ...item.partnerPackage,
        name: item.partnerPackageName,
        price: item.partnerPackagePrice,
        depositPercentage: item.partnerDepositPercentage,
      },
    })),
    ownPackages,
    availablePartnerPackages,
  };
}

export async function createPartnerCollaboration(requesterProfileId: string, targetUsername: string) {
  const requester = await prisma.businessProfile.findUnique({
    where: { id: requesterProfileId },
    select: { id: true, verificationStatus: true, user: { select: { role: true, isActive: true } } },
  });
  const target = await prisma.businessProfile.findFirst({
    where: {
      user: { is: { username: targetUsername, isActive: true } },
      verificationStatus: 'VERIFIED',
    },
    select: { id: true, user: { select: { role: true } } },
  });
  if (!requester || !target || requester.id === target.id) throw new PartnerCollaborationError('Profil usaha tujuan tidak tersedia.');
  if (requester.verificationStatus !== 'VERIFIED') throw new PartnerCollaborationError('Usaha Anda harus terverifikasi untuk mengajukan kerja sama.');
  const isValidPair = (requester.user.role === 'VENDOR' && target.user.role === 'PARTNER') ||
    (requester.user.role === 'PARTNER' && target.user.role === 'VENDOR');
  if (!isValidPair) throw new PartnerCollaborationError('Kerja sama hanya dapat diajukan antara vendor dan partner.');

  const duplicate = await prisma.partnerCollaboration.findFirst({
    where: {
      OR: [
        { requesterProfileId, inviteeProfileId: target.id },
        { requesterProfileId: target.id, inviteeProfileId: requesterProfileId },
      ],
      status: { in: ['PENDING', 'ACTIVE'] },
    },
  });
  if (duplicate) throw new PartnerCollaborationError('Permintaan atau kerja sama dengan profil ini sudah ada.');

  return prisma.partnerCollaboration.create({
    data: {
      requesterProfileId,
      inviteeProfileId: target.id,
      agreementVersion: COLLABORATION_AGREEMENT_VERSION,
      agreementText: COLLABORATION_AGREEMENT,
    },
  });
}

export async function respondToPartnerCollaboration(
  profileId: string,
  id: string,
  action: 'accept' | 'reject' | 'terminate',
) {
  if (action === 'terminate') {
    return prisma.$transaction(async (transaction) => {
      const result = await transaction.partnerCollaboration.updateMany({
        where: { id, status: 'ACTIVE', OR: [{ requesterProfileId: profileId }, { inviteeProfileId: profileId }] },
        data: { status: 'TERMINATED' },
      });
      if (!result.count) return false;
      await transaction.partnerPackageInclusion.updateMany({
        where: { collaborationId: id, status: { in: ['PENDING', 'ACTIVE'] } },
        data: { status: 'REMOVED' },
      });
      return true;
    });
  }
  const result = await prisma.partnerCollaboration.updateMany({
    where: { id, inviteeProfileId: profileId, status: 'PENDING' },
    data: action === 'accept'
      ? { status: 'ACTIVE', inviteeAcceptedAt: new Date() }
      : { status: 'REJECTED' },
  });
  return result.count > 0;
}

export async function createPartnerPackageInclusion(
  vendorProfileId: string,
  input: { collaborationId: string; vendorPackageId: string; partnerPackageId: string },
) {
  const collaboration = await prisma.partnerCollaboration.findFirst({
    where: {
      id: input.collaborationId,
      status: 'ACTIVE',
      OR: [
        { requesterProfileId: vendorProfileId, requester: { is: { user: { is: { role: 'VENDOR' } } } } },
        { inviteeProfileId: vendorProfileId, invitee: { is: { user: { is: { role: 'VENDOR' } } } } },
      ],
    },
    include: {
      requester: { select: { businessName: true } },
      invitee: { select: { businessName: true } },
    },
  });
  if (!collaboration) throw new PartnerCollaborationError('Kerja sama vendor-partner yang aktif tidak ditemukan.');
  const partnerProfileId = collaboration.requesterProfileId === vendorProfileId
    ? collaboration.inviteeProfileId
    : collaboration.requesterProfileId;
  const [vendorPackage, partnerPackage] = await Promise.all([
    prisma.vendorPackage.findFirst({ where: { id: input.vendorPackageId, businessProfileId: vendorProfileId, isActive: true } }),
    prisma.vendorPackage.findFirst({
      where: {
        id: input.partnerPackageId,
        businessProfileId: partnerProfileId,
        isActive: true,
        businessProfile: { is: { user: { is: { role: 'PARTNER' } } } },
      },
    }),
  ]);
  if (!vendorPackage || !partnerPackage) throw new PartnerCollaborationError('Paket aktif dari vendor atau partner tidak ditemukan.');

  const duplicate = await prisma.partnerPackageInclusion.findFirst({
    where: {
      collaborationId: collaboration.id,
      vendorPackageId: vendorPackage.id,
      status: { in: ['PENDING', 'ACTIVE'] },
    },
  });
  if (duplicate) throw new PartnerCollaborationError('Paket partner ini sudah diminta atau aktif pada paket vendor tersebut.');

  return prisma.partnerPackageInclusion.create({
    data: {
      collaborationId: collaboration.id,
      vendorProfileId,
      partnerProfileId,
      vendorPackageId: vendorPackage.id,
      partnerPackageId: partnerPackage.id,
      vendorPackageName: vendorPackage.name,
      partnerPackageName: partnerPackage.name,
      vendorPackagePrice: vendorPackage.price,
      vendorDepositPercentage: vendorPackage.depositPercentage,
      partnerPackagePrice: partnerPackage.price,
      partnerDepositPercentage: partnerPackage.depositPercentage,
      agreementVersion: PACKAGE_AGREEMENT_VERSION,
      agreementText: packageAgreement(
        collaboration.requesterProfileId === vendorProfileId
          ? collaboration.requester.businessName
          : collaboration.invitee.businessName,
        collaboration.requesterProfileId === vendorProfileId
          ? collaboration.invitee.businessName
          : collaboration.requester.businessName,
        vendorPackage,
        partnerPackage,
      ),
    },
  });
}

export async function respondToPartnerPackageInclusion(profileId: string, id: string, action: 'accept' | 'reject' | 'remove') {
  if (action === 'remove') {
    const result = await prisma.partnerPackageInclusion.updateMany({
      where: {
        id,
        status: 'ACTIVE',
        OR: [{ vendorProfileId: profileId }, { partnerProfileId: profileId }],
      },
      data: { status: 'REMOVED' },
    });
    return result.count > 0;
  }
  const result = await prisma.partnerPackageInclusion.updateMany({
    where: { id, partnerProfileId: profileId, status: 'PENDING' },
    data: action === 'accept'
      ? { status: 'ACTIVE', partnerAcceptedAt: new Date() }
      : { status: 'REJECTED' },
  });
  return result.count > 0;
}
