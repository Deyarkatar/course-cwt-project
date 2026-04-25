import { handlePaymentWebhookRoute } from '@/features/payments/routes';

export async function POST(request: Request, context: { params: Promise<{ provider: string }> }) {
  const { provider } = await context.params;
  return handlePaymentWebhookRoute(request, provider.toUpperCase());
}
