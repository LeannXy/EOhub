import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(_request: NextRequest) {
  // Logika pengecekan sesi & RBAC (USER, VENDOR, VENDOR_PARTNER, ADMIN, SUPER_ADMIN)
  // akan dipasang di sini setelah konfigurasi Auth selesai.
  return NextResponse.next();
}

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/events/:path*',
    '/bookings/:path*',
    '/vendor/:path*',
    '/partner/:path*',
    '/admin/:path*',
  ],
};