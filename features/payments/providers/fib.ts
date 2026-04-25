import { createHmac, timingSafeEqual } from 'node:crypto';

import type {
  CreatePaymentIntentInput,
  CreatePaymentIntentResult,
  PaymentProviderAdapter,
  PaymentStatusResult,
  PaymentWebhookEventInput,
  ProviderPaymentStatus
} from '@/features/payments/types';

type JsonRecord = Record<string, unknown>;

function getRequiredEnv(name: string): string {
  const value = process.env[name]?.trim();

  if (!value) {
    throw new Error(`${name} is required for FIB payment integration.`);
  }

  return value;
}

function getOptionalEnv(name: string): string | null {
  const value = process.env[name]?.trim();
  return value ? value : null;
}

function withTimeoutSignal(timeoutMs: number): { signal: AbortSignal; cleanup: () => void } {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  return {
    signal: controller.signal,
    cleanup: () => clearTimeout(timeoutId)
  };
}

function asRecord(value: unknown): JsonRecord {
  return (value && typeof value === 'object' ? value : {}) as JsonRecord;
}

function getNestedValue(payload: unknown, path: string[]): unknown {
  let current: unknown = payload;

  for (const part of path) {
    if (!current || typeof current !== 'object') {
      return undefined;
    }

    current = (current as JsonRecord)[part];
  }

  return current;
}

function extractString(payload: unknown, paths: string[][]): string | null {
  for (const path of paths) {
    const candidate = getNestedValue(payload, path);
    if (typeof candidate === 'string' && candidate.trim()) {
      return candidate.trim();
    }
  }

  return null;
}

function extractInteger(payload: unknown, paths: string[][]): number | undefined {
  for (const path of paths) {
    const candidate = getNestedValue(payload, path);

    if (typeof candidate === 'number' && Number.isInteger(candidate)) {
      return candidate;
    }

    if (typeof candidate === 'string' && candidate.trim()) {
      const parsed = Number.parseInt(candidate.trim(), 10);
      if (Number.isInteger(parsed)) {
        return parsed;
      }
    }
  }

  return undefined;
}

function normalizeProviderStatus(rawStatus: string | null): ProviderPaymentStatus {
  if (!rawStatus) {
    return 'PENDING';
  }

  const normalized = rawStatus.trim().toUpperCase();

  if (
    normalized.includes('CAPTURE') ||
    normalized.includes('SUCCESS') ||
    normalized.includes('PAID') ||
    normalized.includes('SETTLED') ||
    normalized.includes('COMPLETED')
  ) {
    return 'CAPTURED';
  }

  if (normalized.includes('AUTH')) {
    return 'AUTHORIZED';
  }

  if (normalized.includes('REFUND')) {
    return 'REFUNDED';
  }

  if (normalized.includes('CHARGEBACK') || normalized.includes('DISPUTE')) {
    return 'CHARGEBACK';
  }

  if (normalized.includes('EXPIRE') || normalized.includes('TIMEOUT')) {
    return 'EXPIRED';
  }

  if (
    normalized.includes('FAIL') ||
    normalized.includes('DECLINE') ||
    normalized.includes('CANCEL') ||
    normalized.includes('ERROR') ||
    normalized.includes('REJECT')
  ) {
    return 'FAILED';
  }

  return 'PENDING';
}

function extractProviderReference(payload: unknown): string | null {
  return extractString(payload, [
    ['providerReference'],
    ['paymentReference'],
    ['reference'],
    ['transactionId'],
    ['id'],
    ['data', 'providerReference'],
    ['data', 'paymentReference'],
    ['data', 'reference'],
    ['data', 'transactionId'],
    ['data', 'id'],
    ['payment', 'providerReference'],
    ['payment', 'paymentReference'],
    ['payment', 'reference'],
    ['payment', 'id']
  ]);
}

function extractStatus(payload: unknown): ProviderPaymentStatus {
  const rawStatus = extractString(payload, [
    ['status'],
    ['paymentStatus'],
    ['state'],
    ['data', 'status'],
    ['data', 'paymentStatus'],
    ['payment', 'status'],
    ['transaction', 'status']
  ]);

  return normalizeProviderStatus(rawStatus);
}

function extractRedirectUrl(payload: unknown): string | null {
  return extractString(payload, [
    ['redirectUrl'],
    ['paymentUrl'],
    ['checkoutUrl'],
    ['url'],
    ['data', 'redirectUrl'],
    ['data', 'paymentUrl'],
    ['data', 'checkoutUrl'],
    ['data', 'url'],
    ['payment', 'redirectUrl'],
    ['payment', 'paymentUrl'],
    ['payment', 'checkoutUrl'],
    ['links', 'checkout'],
    ['links', 'payment']
  ]);
}

function buildFIBUrl(pathname: string): string {
  const baseUrl = getRequiredEnv('FIB_API_BASE_URL');
  return new URL(pathname, baseUrl).toString();
}

function getPaymentSessionUrl(): string {
  return getOptionalEnv('FIB_PAYMENT_SESSION_URL') ?? buildFIBUrl(getOptionalEnv('FIB_PAYMENT_SESSION_PATH') ?? '/payments/sessions');
}

function getPaymentStatusUrlTemplate(): string {
  return (
    getOptionalEnv('FIB_PAYMENT_STATUS_URL_TEMPLATE') ??
    `${buildFIBUrl(getOptionalEnv('FIB_PAYMENT_STATUS_PATH_TEMPLATE') ?? '/payments/{providerReference}')}`
  );
}

function getRequestTimeoutMs(): number {
  const rawTimeout = getOptionalEnv('FIB_HTTP_TIMEOUT_MS');
  const parsedTimeout = rawTimeout ? Number.parseInt(rawTimeout, 10) : 15000;
  return Number.isFinite(parsedTimeout) && parsedTimeout > 0 ? parsedTimeout : 15000;
}

function buildAuthHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    Accept: 'application/json',
    'Content-Type': 'application/json'
  };

  const merchantId = getOptionalEnv('FIB_MERCHANT_ID');
  const bearerToken = getOptionalEnv('FIB_BEARER_TOKEN');
  const apiKey = getOptionalEnv('FIB_API_KEY');
  const clientId = getOptionalEnv('FIB_CLIENT_ID');
  const clientSecret = getOptionalEnv('FIB_CLIENT_SECRET');

  if ((clientId && !clientSecret) || (!clientId && clientSecret)) {
    throw new Error('FIB_CLIENT_ID and FIB_CLIENT_SECRET must be configured together.');
  }

  if (!bearerToken && !apiKey && !(clientId && clientSecret)) {
    throw new Error('FIB payment integration requires FIB_BEARER_TOKEN, FIB_API_KEY, or both FIB_CLIENT_ID and FIB_CLIENT_SECRET.');
  }

  if (merchantId) {
    headers['X-Merchant-Id'] = merchantId;
  }

  if (apiKey) {
    headers['X-Api-Key'] = apiKey;
  }

  if (bearerToken) {
    headers.Authorization = `Bearer ${bearerToken}`;
  } else if (clientId && clientSecret) {
    headers.Authorization = `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString('base64')}`;
  }

  return headers;
}

function safeParseJson(rawPayload: string): unknown {
  if (!rawPayload.trim()) {
    return {};
  }

  try {
    return JSON.parse(rawPayload) as unknown;
  } catch (error) {
    throw new Error(`FIB returned a non-JSON response body: ${(error as Error).message}`);
  }
}

async function requestJson(url: string, init: RequestInit): Promise<JsonRecord> {
  const { signal, cleanup } = withTimeoutSignal(getRequestTimeoutMs());

  try {
    const response = await fetch(url, {
      ...init,
      signal
    });

    const rawBody = await response.text();

    if (!response.ok) {
      throw new Error(`FIB request failed with status ${response.status}: ${rawBody.slice(0, 1000)}`);
    }

    return asRecord(safeParseJson(rawBody));
  } finally {
    cleanup();
  }
}

function getSignatureFromHeaders(headers: Record<string, string | string[] | undefined>, headerName: string): string | null {
  const directValue = headers[headerName] ?? headers[headerName.toLowerCase()];
  const flattened = Array.isArray(directValue) ? directValue[0] : directValue;

  return typeof flattened === 'string' && flattened.trim() ? flattened.trim() : null;
}

function normalizeSignature(signature: string): string {
  const trimmed = signature.trim();
  const equalsPosition = trimmed.indexOf('=');

  if (equalsPosition > 0) {
    const prefix = trimmed.slice(0, equalsPosition).toLowerCase();
    if (prefix === 'sha256' || prefix === 'hmac-sha256') {
      return trimmed.slice(equalsPosition + 1).trim();
    }
  }

  return trimmed;
}

function timingSafeStringCompare(left: string, right: string): boolean {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);

  if (leftBuffer.length === 0 || leftBuffer.length !== rightBuffer.length) {
    return false;
  }

  return timingSafeEqual(leftBuffer, rightBuffer);
}

function matchesHmacSignature(payload: string, secret: string, signature: string): boolean {
  const normalizedSignature = normalizeSignature(signature);
  const expectedHex = createHmac('sha256', secret).update(payload).digest('hex');
  const expectedBase64 = createHmac('sha256', secret).update(payload).digest('base64');

  return timingSafeStringCompare(expectedHex, normalizedSignature) || timingSafeStringCompare(expectedBase64, normalizedSignature);
}

export class FibPaymentProviderAdapter implements PaymentProviderAdapter {
  code = 'FIB' as const;

  async createPaymentIntent(input: CreatePaymentIntentInput): Promise<CreatePaymentIntentResult> {
    const paymentSessionUrl = getPaymentSessionUrl();
    const rawPayload = await requestJson(paymentSessionUrl, {
      method: 'POST',
      headers: buildAuthHeaders(),
      body: JSON.stringify({
        merchantId: getOptionalEnv('FIB_MERCHANT_ID'),
        orderId: input.orderId,
        amountMinor: input.amountMinor,
        currencyCode: input.currencyCode,
        locale: input.locale,
        returnUrl: input.returnUrl,
        callbackUrl: input.returnUrl,
        customer: {
          name: input.customerName ?? null,
          email: input.customerEmail ?? null
        },
        metadata: input.metadata ?? {}
      })
    });

    const providerReference = extractProviderReference(rawPayload);
    const redirectUrl = extractRedirectUrl(rawPayload);

    if (!providerReference || !redirectUrl) {
      throw new Error('FIB payment session response did not include a provider reference and redirect URL.');
    }

    return {
      providerReference,
      redirectUrl,
      rawPayload
    };
  }

  async fetchPaymentStatus(input: { providerReference: string }): Promise<PaymentStatusResult> {
    const statusUrlTemplate = getPaymentStatusUrlTemplate();
    const statusUrl = statusUrlTemplate.replaceAll('{providerReference}', encodeURIComponent(input.providerReference));
    const rawPayload = await requestJson(statusUrl, {
      method: 'GET',
      headers: buildAuthHeaders()
    });

    const providerReference = extractProviderReference(rawPayload) ?? input.providerReference;

    return {
      providerReference,
      status: extractStatus(rawPayload),
      amountMinor: extractInteger(rawPayload, [
        ['amountMinor'],
        ['data', 'amountMinor'],
        ['payment', 'amountMinor'],
        ['amount']
      ]),
      currencyCode:
        extractString(rawPayload, [
          ['currencyCode'],
          ['data', 'currencyCode'],
          ['payment', 'currencyCode'],
          ['currency']
        ]) ?? undefined,
      rawPayload
    };
  }

  async verifyWebhookSignature(input: { headers: Record<string, string | string[] | undefined>; payload: string }): Promise<boolean> {
    const webhookSecret = getRequiredEnv('FIB_WEBHOOK_SECRET');
    const signatureHeaderName = getOptionalEnv('FIB_WEBHOOK_SIGNATURE_HEADER')?.toLowerCase() ?? 'x-fib-signature';
    const signature = getSignatureFromHeaders(input.headers, signatureHeaderName);

    if (!signature) {
      return false;
    }

    return matchesHmacSignature(input.payload, webhookSecret, signature);
  }

  async verifyCallbackSignature(input: {
    headers: Record<string, string | string[] | undefined>;
    payload: string;
    queryString: string;
  }): Promise<boolean> {
    const callbackSecret = getOptionalEnv('FIB_CALLBACK_SECRET');

    // FIB callback signing details can vary by merchant setup. When no callback secret
    // is configured, we accept the callback and rely on server-side status fetch reconciliation.
    if (!callbackSecret) {
      return true;
    }

    const signatureHeaderName = getOptionalEnv('FIB_CALLBACK_SIGNATURE_HEADER')?.toLowerCase() ?? 'x-fib-callback-signature';
    const signature = getSignatureFromHeaders(input.headers, signatureHeaderName);

    if (!signature) {
      return false;
    }

    const canonicalPayload = input.payload.trim() ? input.payload : input.queryString;

    if (!canonicalPayload.trim()) {
      return false;
    }

    return matchesHmacSignature(canonicalPayload, callbackSecret, signature);
  }

  parseWebhookEvent(input: { payload: unknown }): PaymentWebhookEventInput {
    const payload = asRecord(input.payload);
    const providerReference = extractProviderReference(payload);

    if (!providerReference) {
      throw new Error('Webhook payload did not include a provider reference.');
    }

    const paymentStatus = extractStatus(payload);
    const baseEventType =
      extractString(payload, [
        ['eventType'],
        ['type'],
        ['event'],
        ['data', 'eventType'],
        ['data', 'type']
      ]) ??
      (paymentStatus === 'CAPTURED'
        ? 'payment.captured'
        : paymentStatus === 'REFUNDED'
          ? 'payment.refunded'
          : paymentStatus === 'CHARGEBACK'
            ? 'payment.chargeback'
            : paymentStatus === 'FAILED'
              ? 'payment.failed'
              : paymentStatus === 'EXPIRED'
                ? 'payment.expired'
                : 'payment.updated');

    const eventId = extractString(payload, [
      ['eventId'],
      ['webhookEventId'],
      ['notificationId'],
      ['data', 'eventId']
    ]);

    return {
      providerCode: this.code,
      providerReference,
      eventType: eventId ? `${baseEventType}:${eventId}` : baseEventType,
      paymentStatus,
      payload
    };
  }
}
