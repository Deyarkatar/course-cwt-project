import { FibPaymentProviderAdapter } from '@/features/payments/providers/fib';
import type { PaymentProviderAdapter, PaymentProviderCode } from '@/features/payments/types';

const fibProvider = new FibPaymentProviderAdapter();
const providerRegistry: Record<PaymentProviderCode, PaymentProviderAdapter> = {
  FIB: fibProvider
};

export function getPaymentProvider(code: PaymentProviderCode): PaymentProviderAdapter {
  const provider = providerRegistry[code];

  if (!provider) {
    throw new Error(`Unsupported payment provider: ${code}`);
  }

  return provider;
}

export function listPaymentProviders(): PaymentProviderCode[] {
  return Object.keys(providerRegistry) as PaymentProviderCode[];
}
