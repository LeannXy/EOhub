import { NextResponse } from 'next/server';
import { AuthError } from '@/server/services/auth.service';
import { listAdminAuditLogs } from '@/server/services/admin.service';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const result = await listAdminAuditLogs({
      page: searchParams.get('page'),
      pageSize: searchParams.get('pageSize'),
      entityType: searchParams.get('entityType'),
      query: searchParams.get('query'),
    });
    return NextResponse.json({ ok: true, ...result });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json(
        { ok: false, code: error.code, error: error.message },
        { status: error.statusCode },
      );
    }
    console.error('Admin audit log request failed:', error);
    return NextResponse.json(
      { ok: false, error: 'Terjadi kesalahan pada server.' },
      { status: 500 },
    );
  }
}
