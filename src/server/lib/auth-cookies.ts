import { io } from 'next/cache';
import { cookies } from 'next/headers';
import type { NextResponse } from 'next/server';
import { SESSION_TTL_SECONDS, verifySessionToken } from '@/server/lib/session-token';
import type { SessionPayload } from '@/types/auth';

export const SESSION_COOKIE_NAME = 'eohub_session';

export function attachSessionCookie(response: NextResponse, token: string): void {
  response.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    ...(process.env.NODE_ENV === 'production' ? { maxAge: SESSION_TTL_SECONDS } : {}),
  });
}

export function clearSessionCookie(response: NextResponse): void {
  response.cookies.set(SESSION_COOKIE_NAME, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  });
}

export async function getServerSession(): Promise<SessionPayload | null> {
  await io();
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}
