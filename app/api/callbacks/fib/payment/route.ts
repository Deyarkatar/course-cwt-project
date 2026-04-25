import { handlePaymentCallbackRoute } from '@/features/payments/routes';

export async function GET(request: Request) {
  return handlePaymentCallbackRoute(request, 'FIB');
}

export async function POST(request: Request) {
  return handlePaymentCallbackRoute(request, 'FIB');
}
