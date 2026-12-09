import { createPackageOrderReviewResponse } from '@/server/lib/package-review-api';

export async function POST(
  request: Request,
  { params }: { params: Promise<{ orderId: string }> },
) {
  const { orderId } = await params;
  return createPackageOrderReviewResponse(request, orderId);
}
