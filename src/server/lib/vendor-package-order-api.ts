import { NextResponse } from 'next/server';
import { getCurrentUserWithProfile } from '@/server/services/auth.service';
import {
  listVendorPackageOrders,
  PackageOrderError,
  respondToVendorPackageOrder,
  type VendorPackageOrderStatus,
} from '@/server/services/package-order.service';

async function getVendorProfile() {
  const user = await getCurrentUserWithProfile();
  if (!user || user.role !== 'VENDOR' || !user.businessProfile) return null;
  return user.businessProfile;
}

function errorResponse(error: unknown) {
  if (error instanceof PackageOrderError) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 400 });
  }
  console.error('Vendor package order request failed:', error);
  return NextResponse.json({ ok: false, error: 'Pesanan gagal diproses.' }, { status: 500 });
}

export async function getVendorPackageOrdersResponse() {
  try {
    const profile = await getVendorProfile();
    if (!profile) {
      return NextResponse.json({ ok: false, error: 'Akses vendor diperlukan.' }, { status: 403 });
    }

    const result = await listVendorPackageOrders(profile.id);
    return NextResponse.json({ ok: true, ...result });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function updateVendorPackageOrderResponse(request: Request, orderId: string) {
  try {
    const profile = await getVendorProfile();
    if (!profile) {
      return NextResponse.json({ ok: false, error: 'Akses vendor diperlukan.' }, { status: 403 });
    }

    const body = await request.json().catch(() => null);
    const status = body && typeof body === 'object' && !Array.isArray(body)
      ? (body as Record<string, unknown>).status
      : null;
    if (status !== 'ACCEPTED' && status !== 'REJECTED') {
      return NextResponse.json({ ok: false, error: 'Respons pesanan tidak valid.' }, { status: 400 });
    }

    const order = await respondToVendorPackageOrder(
      profile.id,
      orderId,
      status as VendorPackageOrderStatus,
    );
    if (!order) {
      return NextResponse.json(
        { ok: false, error: 'Pesanan tidak ditemukan atau sudah direspons.' },
        { status: 409 },
      );
    }

    return NextResponse.json({ ok: true, order });
  } catch (error) {
    return errorResponse(error);
  }
}
