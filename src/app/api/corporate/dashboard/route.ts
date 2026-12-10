import { connection } from 'next/server';
import { getCorporateDashboardResponse } from '@/server/lib/corporate-dashboard-api';

export async function GET() {
  await connection();
  return getCorporateDashboardResponse();
}
