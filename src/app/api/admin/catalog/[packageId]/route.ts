import { NextResponse } from 'next/server';
import { AuthError } from '@/server/services/auth.service';
import { setAdminCatalogStatus } from '@/server/services/admin.service';

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ packageId: string }> },
) {
  try {
    const { packageId } = await params;
    const body = await request.json().catch(() => null);
    if (
      !body ||
      typeof body.isActive !== 'boolean' ||
      typeof body.reason !== 'string' ||
      body.reason.length > 1000
    ) {
      return NextResponse.json(
        { ok: false, error: 'isActive dan alasan wajib valid (maksimal 1000 karakter).' },
        { status: 400 },
      );
    }

    await setAdminCatalogStatus(packageId, body.isActive, body.reason);
    return NextResponse.json({ ok: true, isActive: body.isActive });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json(
        { ok: false, code: error.code, error: error.message },
        { status: error.statusCode },
      );
    }
    console.error('Admin catalog moderation failed:', error);
    return NextResponse.json(
      { ok: false, error: 'Terjadi kesalahan pada server.' },
      { status: 500 },
    );
  }
}
