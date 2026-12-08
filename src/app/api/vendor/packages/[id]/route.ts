import {
  deleteVendorPackageResponse,
  updateVendorPackageResponse,
} from '@/server/lib/vendor-package-api';

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: RouteContext) {
  const { id } = await params;
  return updateVendorPackageResponse(request, id);
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  const { id } = await params;
  return deleteVendorPackageResponse(id);
}
