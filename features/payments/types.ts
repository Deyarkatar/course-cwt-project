import type { Locale } from '@/lib/localization/locales';

export type PaymentProviderCode = 'FIB' | string;

export interface CreatePaymentIntentInput {
  orderId: string;
  amountMinor: number;
  currencyCode: 'IQD';
  locale: Locale;
  returnUrl: string;
  customerName?: string;
  customerEmail?: string;
  metadata?: Record<string, unknown>;
}

export interface CreatePaymentIntentResult {
  providerReference: string;
  redirectUrl: string;
  rawPayload?: Record<string, unknown>;
}

export type ProviderPaymentStatus = 'PENDING' | 'AUTHORIZED' | 'CAPTURED' | 'FAILED' | 'EXPIRED' | 'REFUNDED' | 'CHARGEBACK';

export interface PaymentStatusResult {
  providerReference: string;
  status: ProviderPaymentStatus;
  amountMinor?: number;
  currencyCode?: string;
  rawPayload: Record<string, unknown>;
}

export interface PaymentWebhookEventInput {
  providerCode: PaymentProviderCode;
  providerReference: string;
  eventType: string;
  paymentStatus: ProviderPaymentStatus;
  payload: Record<string, unknown>;
}

export interface PaymentProviderAdapter {
  code: PaymentProviderCode;
  createPaymentIntent(input: CreatePaymentIntentInput): Promise<CreatePaymentIntentResult>;
  fetchPaymentStatus(input: { providerReference: string }): Promise<PaymentStatusResult>;
  verifyWebhookSignature(input: { headers: Record<string, string | string[] | undefined>; payload: string }): Promise<boolean>;
  verifyCallbackSignature?(input: {
    headers: Record<string, string | string[] | undefined>;
    payload: string;
    queryString: string;
  }): Promise<boolean>;
  parseWebhookEvent(input: { payload: unknown }): PaymentWebhookEventInput;
}
