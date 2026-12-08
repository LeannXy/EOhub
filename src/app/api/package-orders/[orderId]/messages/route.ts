import { connection } from 'next/server';
import {
  getPackageOrderMessagesResponse,
  sendPackageOrderMessageResponse,
} from '@/server/lib/package-order-message-api';

type RouteContext = { params: Promise<{ orderId: string }> };

export async function GET(_request: Request, { params }: RouteContext) {
  await connection();
  const { orderId } = await params;
  return getPackageOrderMessagesResponse(orderId);
}

export async function POST(request: Request, { params }: RouteContext) {
  const { orderId } = await params;
  return sendPackageOrderMessageResponse(request, orderId);
}
