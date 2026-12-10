import { NextResponse } from 'next/server';
import { getCurrentUserWithProfile } from '@/server/services/auth.service';
import {
  COLLABORATION_AGREEMENT,
  PartnerCollaborationError,
  createPartnerCollaboration,
  listPartnerCollaborationDashboard,
  respondToPartnerCollaboration,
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
  console.error('Partner collaboration request failed:', error);
  return NextResponse.json({ ok: false, error: 'Permintaan kerja sama gagal diproses.' }, { status: 500 });
}

export async function GET() {
  try {
    const user = await getBusinessUser();
    if (!user?.businessProfile) return NextResponse.json({ ok: false, error: 'Akses vendor atau partner diperlukan.' }, { status: 403 });
    const dashboard = await listPartnerCollaborationDashboard(user.businessProfile.id, user.role as 'VENDOR' | 'PARTNER');
    return NextResponse.json({ ok: true, agreementText: COLLABORATION_AGREEMENT, ...dashboard });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await getBusinessUser();
    if (!user?.businessProfile) return NextResponse.json({ ok: false, error: 'Akses vendor atau partner diperlukan.' }, { status: 403 });
    const body = await request.json().catch(() => null) as Record<string, unknown> | null;
    const username = typeof body?.username === 'string' ? body.username.trim() : '';
    if (!username || username.length > 100) return NextResponse.json({ ok: false, error: 'Username profil tujuan tidak valid.' }, { status: 400 });
    if (body?.agreementAccepted !== true) return NextResponse.json({ ok: false, error: 'Baca dan setujui ketentuan kerja sama terlebih dahulu.' }, { status: 400 });
    const collaboration = await createPartnerCollaboration(user.businessProfile.id, username);
    return NextResponse.json({ ok: true, collaboration }, { status: 201 });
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
    if (!id || (action !== 'accept' && action !== 'reject' && action !== 'terminate')) return NextResponse.json({ ok: false, error: 'Tindakan kerja sama tidak valid.' }, { status: 400 });
    if (body?.agreementAccepted !== true) return NextResponse.json({ ok: false, error: 'Baca dan centang persetujuan sebelum merespons.' }, { status: 400 });
    const updated = await respondToPartnerCollaboration(user.businessProfile.id, id, action);
    if (!updated) return NextResponse.json({ ok: false, error: 'Permintaan tidak ditemukan atau sudah diproses.' }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}
