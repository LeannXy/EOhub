import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { SESSION_COOKIE_NAME } from '@/server/lib/auth-cookies';
import { verifySessionToken } from '@/server/lib/session-token';
import { ROLE_DEFAULT_REDIRECT, ROUTE_ROLE_RULES } from '@/types/auth';

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = token ? await verifySessionToken(token) : null;

  // Redirect authenticated users away from /login or /register to their own role dashboard
  if (pathname === '/login' || pathname === '/register') {
    if (session) {
      return NextResponse.redirect(new URL(ROLE_DEFAULT_REDIRECT[session.role], request.url));
    }
    return NextResponse.next();
  }

  // Match protected role routes
  const matchedRule = ROUTE_ROLE_RULES.find(
    (rule) => pathname === rule.prefix || pathname.startsWith(`${rule.prefix}/`)
  );

  if (!matchedRule) {
    return NextResponse.next();
  }

  if (!session) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('next', pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (!matchedRule.allowedRoles.includes(session.role)) {
    const fallbackUrl = new URL(ROLE_DEFAULT_REDIRECT[session.role], request.url);
    return NextResponse.redirect(fallbackUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/login',
    '/register',
    '/dashboard/:path*',
    '/events/:path*',
    '/bookings/:path*',
    '/partner/:path*',
    '/vendor/:path*',
    '/admin/:path*',
  ],
};
