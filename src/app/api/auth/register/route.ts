import { NextResponse } from 'next/server';
import { attachSessionCookie } from '@/server/lib/auth-cookies';
import { AuthError, registerUser } from '@/server/services/auth.service';
import { validateRegisterInput } from '@/validations/auth.validation';

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const validation = validateRegisterInput(body);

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

    const result = await registerUser(validation.data);

    const response = NextResponse.json(
      {
        ok: true,
        user: result.user,
        redirectTo: result.redirectTo,
      },
      { status: 201 }
    );

    attachSessionCookie(response, result.token);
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
