import { NextResponse } from 'next/server';
import { attachSessionCookie } from '@/server/lib/auth-cookies';
import { signSessionToken } from '@/server/lib/session-token';
import {
  AuthError,
  getCurrentUserWithProfile,
  updateCurrentUserProfile,
} from '@/server/services/auth.service';
import { validateUpdateProfileInput } from '@/validations/auth.validation';

export async function GET() {
  const user = await getCurrentUserWithProfile();

  if (!user) {
    return NextResponse.json(
      { ok: false, error: 'Unauthenticated' },
      { status: 401 }
    );
  }

  return NextResponse.json({ ok: true, user }, { status: 200 });
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const validation = validateUpdateProfileInput(body);

    if (!validation.success || !validation.data) {
      return NextResponse.json(
        {
          ok: false,
          error: validation.error ?? 'Input tidak valid.',
          fieldErrors: validation.fieldErrors,
        },
        { status: 400 }
      );
    }

    const updatedUser = await updateCurrentUserProfile(validation.data);
    const token = await signSessionToken(updatedUser);

    const response = NextResponse.json(
      { ok: true, user: updatedUser },
      { status: 200 }
    );
    attachSessionCookie(response, token);
    return response;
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
