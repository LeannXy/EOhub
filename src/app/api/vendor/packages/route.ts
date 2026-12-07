import { createVendorPackageResponse, getVendorPackagesResponse } from '@/server/lib/vendor-package-api';

export async function GET() {
  return getVendorPackagesResponse();
}

export async function POST(request: Request) {
  return createVendorPackageResponse(request);
}
