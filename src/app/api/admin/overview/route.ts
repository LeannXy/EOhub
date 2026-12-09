import { NextResponse } from 'next/server';
import { AuthError } from '@/server/services/auth.service';
import { getAdminOverview } from '@/server/services/admin.service';

export async function GET() {
  try {
    const overview = await getAdminOverview();
    return NextResponse.json({ ok: true, overview });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json(
        { ok: false, code: error.code, error: error.message },
        { status: error.statusCode },
      );
    }
    console.error('Admin overview request failed:', error);
    return NextResponse.json(
      { ok: false, error: 'Terjadi kesalahan pada server.' },
      { status: 500 },
    );
  }
}
