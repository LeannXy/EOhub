import { NextResponse } from 'next/server';
import { EmailOtpError, isAuthOtpConfigured, resendAuthOtp } from '@/server/services/auth-otp.service';

export async function POST(request: Request) {
  if (!isAuthOtpConfigured()) {
    return NextResponse.json(
      { ok: false, code: 'OTP_EMAIL_NOT_CONFIGURED', error: 'Verifikasi email belum dikonfigurasi.' },
      { status: 503 },
    );
  }

  const body = await request.json().catch(() => null);
  const challengeId = body && typeof body.challengeId === 'string' ? body.challengeId : '';
  if (!challengeId || challengeId.length > 100) {
    return NextResponse.json(
      { ok: false, code: 'OTP_INPUT_INVALID', error: 'Sesi verifikasi tidak valid.' },
      { status: 400 },
    );
  }

  try {
    const result = await resendAuthOtp(challengeId);
    return NextResponse.json({ ok: true, ...result }, { status: 200 });
  } catch (error) {
    if (error instanceof EmailOtpError) {
      const response = NextResponse.json(
        { ok: false, code: error.code, error: error.message, ...error.details },
        { status: error.statusCode },
      );
      if (typeof error.details.retryAfterSeconds === 'number') {
        response.headers.set('Retry-After', String(error.details.retryAfterSeconds));
      }
      return response;
    }
    return NextResponse.json(
      { ok: false, error: 'Terjadi kesalahan pada server.' },
      { status: 500 },
    );
  }
}
