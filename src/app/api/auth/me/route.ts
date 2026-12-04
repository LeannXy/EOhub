import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/server/services/auth.service';

export async function GET() {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json(
      { ok: false, error: 'Unauthenticated' },
      { status: 401 }
    );
  }

  return NextResponse.json({ ok: true, user }, { status: 200 });
}
