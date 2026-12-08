import { connection } from 'next/server';
import {
  createClientPackageOrderResponse,
  getClientPackageOrdersResponse,
} from '@/server/lib/package-order-api';

export async function GET() {
  await connection();
  return getClientPackageOrdersResponse();
}

export async function POST(request: Request) {
  return createClientPackageOrderResponse(request);
}
