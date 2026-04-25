import { handlePaymentWebhookRoute } from '@/features/payments/routes';

export async function POST(request: Request) {
  return handlePaymentWebhookRoute(request, 'FIB');
}
