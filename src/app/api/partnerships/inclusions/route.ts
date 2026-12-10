import { NextResponse } from 'next/server';
import { getCurrentUserWithProfile } from '@/server/services/auth.service';
import {
  PartnerCollaborationError,
  createPartnerPackageInclusion,
  listPartnerCollaborationDashboard,
  respondToPartnerPackageInclusion,
} from '@/server/services/partner-collaboration.service';

async function getBusinessUser() {
  const user = await getCurrentUserWithProfile();
  if (!user || (user.role !== 'VENDOR' && user.role !== 'PARTNER') || !user.businessProfile) return null;
  return user;
}

function errorResponse(error: unknown) {
  if (error instanceof PartnerCollaborationError) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 400 });
  }
  console.error('Partner package inclusion request failed:', error);
  return NextResponse.json({ ok: false, error: 'Permintaan paket partner gagal diproses.' }, { status: 500 });
}

export async function GET() {
  try {
    const user = await getBusinessUser();
    if (!user?.businessProfile) return NextResponse.json({ ok: false, error: 'Akses vendor atau partner diperlukan.' }, { status: 403 });
    const dashboard = await listPartnerCollaborationDashboard(user.businessProfile.id, user.role as 'VENDOR' | 'PARTNER');
    return NextResponse.json({ ok: true, inclusions: dashboard.inclusions });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await getBusinessUser();
    if (!user || user.role !== 'VENDOR' || !user.businessProfile) return NextResponse.json({ ok: false, error: 'Hanya vendor yang dapat mengajukan paket partner.' }, { status: 403 });
    const body = await request.json().catch(() => null) as Record<string, unknown> | null;
    if (body?.agreementAccepted !== true) return NextResponse.json({ ok: false, error: 'Baca dan setujui rincian paket sebelum mengirim permintaan.' }, { status: 400 });
    const collaborationId = typeof body.collaborationId === 'string' ? body.collaborationId : '';
    const vendorPackageId = typeof body.vendorPackageId === 'string' ? body.vendorPackageId : '';
    const partnerPackageId = typeof body.partnerPackageId === 'string' ? body.partnerPackageId : '';
    if (!collaborationId || !vendorPackageId || !partnerPackageId) return NextResponse.json({ ok: false, error: 'Pilih kerja sama dan kedua paket terlebih dahulu.' }, { status: 400 });
    const inclusion = await createPartnerPackageInclusion(user.businessProfile.id, { collaborationId, vendorPackageId, partnerPackageId });
    return NextResponse.json({ ok: true, inclusion }, { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await getBusinessUser();
    if (!user?.businessProfile) return NextResponse.json({ ok: false, error: 'Akses vendor atau partner diperlukan.' }, { status: 403 });
    const body = await request.json().catch(() => null) as Record<string, unknown> | null;
    const id = typeof body?.id === 'string' ? body.id : '';
    const action = body?.action;
    if (!id || (action !== 'accept' && action !== 'reject' && action !== 'remove')) return NextResponse.json({ ok: false, error: 'Tindakan paket tidak valid.' }, { status: 400 });
    if (action !== 'remove' && user.role !== 'PARTNER') return NextResponse.json({ ok: false, error: 'Hanya partner yang dapat menyetujui atau menolak paket.' }, { status: 403 });
    if (body?.agreementAccepted !== true) return NextResponse.json({ ok: false, error: 'Baca dan centang persetujuan paket sebelum merespons.' }, { status: 400 });
    const updated = await respondToPartnerPackageInclusion(user.businessProfile.id, id, action);
    if (!updated) return NextResponse.json({ ok: false, error: 'Permintaan paket tidak ditemukan atau sudah diproses.' }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}
