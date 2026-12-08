import { connection } from 'next/server';
import { getVendorPackageOrdersResponse } from '@/server/lib/vendor-package-order-api';

export async function GET() {
  await connection();
  return getVendorPackageOrdersResponse();
}
