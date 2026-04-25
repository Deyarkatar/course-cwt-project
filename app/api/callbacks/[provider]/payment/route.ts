import { handlePaymentCallbackRoute } from '@/features/payments/routes';

export async function GET(request: Request, context: { params: Promise<{ provider: string }> }) {
  const { provider } = await context.params;
  return handlePaymentCallbackRoute(request, provider.toUpperCase());
}

export async function POST(request: Request, context: { params: Promise<{ provider: string }> }) {
  const { provider } = await context.params;
  return handlePaymentCallbackRoute(request, provider.toUpperCase());
}
