import { NextResponse } from 'next/server';
import { getCurrentUserWithProfile } from '@/server/services/auth.service';
import {
  createClientPackageOrder,
  listClientPackageOrders,
  PackageOrderError,
} from '@/server/services/package-order.service';

function validateOrderInput(value: unknown) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new PackageOrderError('Data pemesanan tidak valid.');
  }

  const input = value as Record<string, unknown>;
  const packageId = typeof input.packageId === 'string' ? input.packageId.trim() : '';
  const eventName = typeof input.eventName === 'string' ? input.eventName.trim() : '';
  const eventType = typeof input.eventType === 'string' ? input.eventType.trim() : '';
  const dateValue = typeof input.eventDate === 'string' ? input.eventDate.trim() : '';
  const location = typeof input.location === 'string' ? input.location.trim() : '';
  const guestCount = typeof input.guestCount === 'number' ? input.guestCount : Number.NaN;
  const note = typeof input.note === 'string' ? input.note.trim() : '';
  const parsedEventDate = /^\d{4}-\d{2}-\d{2}$/.test(dateValue)
    ? new Date(`${dateValue}T00:00:00.000Z`)
    : null;

  if (!packageId || packageId.length > 100) throw new PackageOrderError('Paket yang dipilih tidak valid.');
  if (eventName.length < 2 || eventName.length > 120) throw new PackageOrderError('Nama acara wajib diisi (2–120 karakter).');
  if (eventType.length < 2 || eventType.length > 80) throw new PackageOrderError('Jenis acara wajib diisi (2–80 karakter).');
  if (!parsedEventDate || Number.isNaN(parsedEventDate.getTime()) || parsedEventDate.toISOString().slice(0, 10) !== dateValue) throw new PackageOrderError('Tanggal acara tidak valid.');
  const todayInJakarta = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
  if (dateValue < todayInJakarta) throw new PackageOrderError('Tanggal acara tidak boleh lebih awal dari hari ini.');
  if (location.length < 2 || location.length > 250) throw new PackageOrderError('Lokasi wajib diisi (2–250 karakter).');
  if (!Number.isSafeInteger(guestCount) || guestCount < 1 || guestCount > 100_000) throw new PackageOrderError('Jumlah tamu harus berupa bilangan bulat yang valid.');
  if (note.length > 1000) throw new PackageOrderError('Catatan tambahan maksimal 1.000 karakter.');

  return { packageId, eventName, eventType, eventDate: dateValue, location, guestCount, note };
}

async function getClient() {
  const user = await getCurrentUserWithProfile();
  if (!user) {
    return { response: NextResponse.json({ ok: false, code: 'UNAUTHENTICATED', error: 'Silakan masuk untuk mengirim permintaan paket.' }, { status: 401 }) };
  }
  if (user.role !== 'USER' && user.role !== 'CLIENT_CORPORATE') {
    return { response: NextResponse.json({ ok: false, code: 'FORBIDDEN', error: 'Pemesanan paket hanya tersedia untuk akun client.' }, { status: 403 }) };
  }
  return { user };
}

function errorResponse(error: unknown) {
  if (error instanceof PackageOrderError) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 400 });
  }
  console.error('Package order request failed:', error);
  return NextResponse.json({ ok: false, error: 'Permintaan pesanan gagal diproses.' }, { status: 500 });
}

export async function getClientPackageOrdersResponse() {
  try {
    const access = await getClient();
    if ('response' in access) return access.response;
    const orders = await listClientPackageOrders(access.user.id);
    return NextResponse.json({ ok: true, orders });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function createClientPackageOrderResponse(request: Request) {
  try {
    const access = await getClient();
    if ('response' in access) return access.response;

    const body = await request.json().catch(() => null);
    const input = validateOrderInput(body);
    const order = await createClientPackageOrder(access.user.id, input);
    return NextResponse.json({ ok: true, order }, { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}
