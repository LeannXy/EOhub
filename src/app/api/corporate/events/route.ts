import { createCorporateEventResponse } from '@/server/lib/corporate-dashboard-api';

export async function POST(request: Request) {
  return createCorporateEventResponse(request);
}
