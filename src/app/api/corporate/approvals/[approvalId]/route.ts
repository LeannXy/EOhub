import { updateCorporateApprovalResponse } from '@/server/lib/corporate-dashboard-api';

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ approvalId: string }> },
) {
  const { approvalId } = await params;
  return updateCorporateApprovalResponse(request, approvalId);
}
