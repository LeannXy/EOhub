import { NextResponse } from 'next/server';
import { getCurrentUserWithProfile } from '@/server/services/auth.service';
import {
  createPackageOrderMessage,
  listPackageOrderMessages,
} from '@/server/services/package-order.service';

async function getParticipant() {
  const user = await getCurrentUserWithProfile();
  if (!user || (user.role !== 'USER' && user.role !== 'CLIENT_CORPORATE' && user.role !== 'VENDOR')) {
    return {
      response: NextResponse.json(
        { ok: false, error: 'Silakan masuk sebagai client atau vendor.' },
        { status: 401 },
      ),
    };
  }

  if (
    user.role === 'VENDOR' &&
    user.businessProfile?.verificationStatus !== 'VERIFIED'
  ) {
    return {
      response: NextResponse.json(
        {
          ok: false,
          code: 'BUSINESS_PENDING_VERIFICATION',
          error: 'Akun vendor masih menunggu verifikasi. Percakapan belum dapat digunakan.',
        },
        { status: 403 },
      ),
    };
  }

  return { user };
}

export async function getPackageOrderMessagesResponse(orderId: string) {
  try {
    const access = await getParticipant();
    if ('response' in access) return access.response;

    const result = await listPackageOrderMessages(orderId, access.user.id);
    if (!result) {
      return NextResponse.json({ ok: false, error: 'Pesanan tidak ditemukan.' }, { status: 404 });
    }
    return NextResponse.json({ ok: true, ...result });
  } catch (error) {
    console.error('Package order messages request failed:', error);
    return NextResponse.json({ ok: false, error: 'Percakapan gagal dimuat.' }, { status: 500 });
  }
}

export async function sendPackageOrderMessageResponse(request: Request, orderId: string) {
  try {
    const access = await getParticipant();
    if ('response' in access) return access.response;

    const body = await request.json().catch(() => null);
    const text = body && typeof body === 'object' && !Array.isArray(body)
      && typeof (body as Record<string, unknown>).body === 'string'
      ? ((body as Record<string, string>).body).trim()
      : '';
    if (!text || text.length > 2000) {
      return NextResponse.json(
        { ok: false, error: 'Pesan wajib diisi dan maksimal 2.000 karakter.' },
        { status: 400 },
      );
    }

    const message = await createPackageOrderMessage(orderId, access.user.id, text);
    if (!message) {
      return NextResponse.json({ ok: false, error: 'Pesanan tidak ditemukan.' }, { status: 404 });
    }
    return NextResponse.json({ ok: true, message }, { status: 201 });
  } catch (error) {
    console.error('Package order message send failed:', error);
    return NextResponse.json({ ok: false, error: 'Pesan gagal dikirim.' }, { status: 500 });
  }
}
