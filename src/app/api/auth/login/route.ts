import { NextResponse } from 'next/server';
import { EmailOtpError, isAuthOtpConfigured } from '@/server/services/auth-otp.service';
import { AuthError, loginWithPortal } from '@/server/services/auth.service';
import { validateLoginInput } from '@/validations/auth.validation';

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const validation = validateLoginInput(body);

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

    if (!isAuthOtpConfigured()) {
      return NextResponse.json(
        { ok: false, code: 'OTP_EMAIL_NOT_CONFIGURED', error: 'Verifikasi email belum dikonfigurasi.' },
        { status: 503 },
      );
    }

    const result = await loginWithPortal(validation.data);

    return NextResponse.json({ ok: true, requiresOtp: true, ...result }, { status: 200 });
  } catch (error) {
    if (error instanceof EmailOtpError) {
      return NextResponse.json(
        { ok: false, code: error.code, error: error.message, ...error.details },
        { status: error.statusCode },
      );
    }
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
