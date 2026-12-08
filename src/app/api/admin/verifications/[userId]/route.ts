import { NextResponse } from 'next/server';
import { AuthError, reviewBusinessApplication } from '@/server/services/auth.service';

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ userId: string }> }
) {
  try {
    const { userId } = await params;
    const body = await request.json().catch(() => null);
    const status = body?.status;
    if (status !== 'VERIFIED' && status !== 'REJECTED') {
      return NextResponse.json(
        { ok: false, error: 'Pilih keputusan verifikasi yang valid.' },
        { status: 400 }
      );
    }

    await reviewBusinessApplication(userId, status);
    return NextResponse.json({ ok: true, status }, { status: 200 });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json(
        { ok: false, code: error.code, error: error.message },
        { status: error.statusCode }
      );
    }

    return NextResponse.json(
      { ok: false, error: 'Terjadi kesalahan pada server.' },
      { status: 500 }
    );
  }
}