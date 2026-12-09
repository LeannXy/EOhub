import { replyToPackageReviewResponse } from '@/server/lib/package-review-api';

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ reviewId: string }> },
) {
  const { reviewId } = await params;
  return replyToPackageReviewResponse(request, reviewId);
}
