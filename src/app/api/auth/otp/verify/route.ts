import { NextResponse } from 'next/server';
import { attachSessionCookie } from '@/server/lib/auth-cookies';
import { EmailOtpError, verifyAuthOtp } from '@/server/services/auth-otp.service';

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const challengeId = body && typeof body.challengeId === 'string' ? body.challengeId : '';
  const code = body && typeof body.code === 'string' ? body.code : '';

  if (!challengeId || challengeId.length > 100 || !/^\d{6}$/.test(code)) {
    return NextResponse.json(
      { ok: false, code: 'OTP_INPUT_INVALID', error: 'Masukkan 6 digit kode OTP.' },
      { status: 400 },
    );
  }

  try {
    const result = await verifyAuthOtp(challengeId, code);
    const response = NextResponse.json(
      { ok: true, user: result.user, redirectTo: result.redirectTo },
      { status: 200 },
    );
    attachSessionCookie(response, result.token);
    return response;
  } catch (error) {
    if (error instanceof EmailOtpError) {
      return NextResponse.json(
        { ok: false, code: error.code, error: error.message },
        { status: error.statusCode },
      );
    }
    return NextResponse.json(
      { ok: false, error: 'Terjadi kesalahan pada server.' },
      { status: 500 },
    );
  }
}
