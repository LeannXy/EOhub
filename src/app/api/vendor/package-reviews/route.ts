import { connection } from 'next/server';
import { getVendorPackageReviewsResponse } from '@/server/lib/package-review-api';

export async function GET() {
  await connection();
  return getVendorPackageReviewsResponse();
}
