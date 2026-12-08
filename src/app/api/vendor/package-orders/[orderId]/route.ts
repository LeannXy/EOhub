import { updateVendorPackageOrderResponse } from '@/server/lib/vendor-package-order-api';

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ orderId: string }> },
) {
  const { orderId } = await params;
  return updateVendorPackageOrderResponse(request, orderId);
}
