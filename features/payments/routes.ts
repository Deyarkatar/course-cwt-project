import { NextResponse } from 'next/server';

import { normalizeLocale } from '@/lib/localization/locales';

import { getPaymentProvider } from '@/features/payments/registry';
import { reconcilePaymentByProviderReference, recordPaymentWebhookEvent, type PaymentReconciliationOutcome } from '@/features/payments/service';

function headersToRecord(headers: Headers): Record<string, string | string[] | undefined> {
  const result: Record<string, string | string[] | undefined> = {};

  headers.forEach((value, key) => {
    result[key] = value;
  });

  return result;
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Unexpected error';
}

function getProviderReference(url: URL, body: Record<string, unknown>): string | null {
  const directValue = url.searchParams.get('providerReference') ?? url.searchParams.get('paymentReference') ?? url.searchParams.get('reference');

  if (directValue) {
    return directValue;
  }

  const bodyValue = body.providerReference ?? body.paymentReference ?? body.reference;

  return typeof bodyValue === 'string' && bodyValue.trim() ? bodyValue.trim() : null;
}

function parseBody(rawBody: string): Record<string, unknown> {
  if (!rawBody.trim()) {
    return {};
  }

  const parsed = JSON.parse(rawBody) as unknown;
  return (parsed && typeof parsed === 'object' ? parsed : {}) as Record<string, unknown>;
}

function shouldRedirectToFailure(paymentStatus: string | undefined): boolean {
  return paymentStatus === 'FAILED' || paymentStatus === 'EXPIRED' || paymentStatus === 'CHARGEBACK';
}

function shouldRedirectToSuccess(paymentStatus: string | undefined): boolean {
  return paymentStatus === 'CAPTURED';
}

function buildOrderStatusRedirectUrl(
  requestUrl: URL,
  outcome: PaymentReconciliationOutcome,
  orderNumber: string,
  localeRaw: string | null,
  providerReference: string
): URL {
  const locale = normalizeLocale(localeRaw);
  const paymentStatus = outcome.paymentStatus ?? 'PENDING';
  let pathname = `/${locale}/checkout/${encodeURIComponent(orderNumber)}`;

  if (shouldRedirectToSuccess(paymentStatus)) {
    pathname = `/${locale}/payment/success`;
  } else if (shouldRedirectToFailure(paymentStatus)) {
    pathname = `/${locale}/payment/failure`;
  }

  const redirectUrl = new URL(pathname, requestUrl.origin);
  redirectUrl.searchParams.set('orderNumber', orderNumber);
  redirectUrl.searchParams.set('providerReference', providerReference);
  redirectUrl.searchParams.set('paymentStatus', paymentStatus);

  return redirectUrl;
}

function buildSafeReturnUrl(candidateUrl: string, requestUrl: URL): URL | null {
  try {
    const parsed = new URL(candidateUrl, requestUrl.origin);

    if (parsed.origin !== requestUrl.origin) {
      return null;
    }

    return parsed;
  } catch {
    return null;
  }
}

export async function handlePaymentWebhookRoute(request: Request, providerCode: string): Promise<Response> {
  const rawBody = await request.text();
  let provider;

  try {
    provider = getPaymentProvider(providerCode);
  } catch {
    return NextResponse.json(
      {
        error: 'Unsupported payment provider.'
      },
      {
        status: 404
      }
    );
  }

  let parsedPayload: Record<string, unknown>;

  try {
    parsedPayload = parseBody(rawBody);
  } catch {
    return NextResponse.json(
      {
        error: 'Webhook payload must be valid JSON.'
      },
      {
        status: 400
      }
    );
  }

  try {
    const outcome = await recordPaymentWebhookEvent({
      providerCode: provider.code,
      headers: headersToRecord(request.headers),
      rawBody,
      parsedPayload
    });

    return NextResponse.json({
      status: 'ok',
      outcome
    });
  } catch (error) {
    const errorMessage = getErrorMessage(error);
    const statusCode = errorMessage.toLowerCase().includes('signature') ? 401 : 400;

    return NextResponse.json(
      {
        error: errorMessage
      },
      {
        status: statusCode
      }
    );
  }
}

export async function handlePaymentCallbackRoute(request: Request, providerCode: string): Promise<Response> {
  const url = new URL(request.url);
  const rawBody = request.method === 'POST' ? await request.text() : '';
  let parsedPayload: Record<string, unknown> = {};

  if (rawBody.trim()) {
    try {
      parsedPayload = parseBody(rawBody);
    } catch {
      return NextResponse.json(
        {
          error: 'Callback payload must be valid JSON.'
        },
        {
          status: 400
        }
      );
    }
  }

  let provider;

  try {
    provider = getPaymentProvider(providerCode);
  } catch {
    return NextResponse.json(
      {
        error: 'Unsupported payment provider.'
      },
      {
        status: 404
      }
    );
  }

  if (provider.verifyCallbackSignature) {
    const callbackVerified = await provider.verifyCallbackSignature({
      headers: headersToRecord(request.headers),
      payload: rawBody,
      queryString: url.searchParams.toString()
    });

    if (!callbackVerified) {
      return NextResponse.json(
        {
          error: 'Invalid payment callback signature.'
        },
        {
          status: 401
        }
      );
    }
  }

  const providerReference = getProviderReference(url, parsedPayload);

  if (!providerReference) {
    return NextResponse.json(
      {
        error: 'providerReference is required.'
      },
      {
        status: 400
      }
    );
  }

  let outcome: PaymentReconciliationOutcome;

  try {
    outcome = await reconcilePaymentByProviderReference({
      providerCode: provider.code,
      providerReference
    });
  } catch (error) {
    return NextResponse.json(
      {
        error: getErrorMessage(error)
      },
      {
        status: 400
      }
    );
  }

  const orderNumber = url.searchParams.get('orderNumber');

  if (orderNumber) {
    return NextResponse.redirect(
      buildOrderStatusRedirectUrl(url, outcome, orderNumber, url.searchParams.get('locale'), providerReference)
    );
  }

  const returnUrl = url.searchParams.get('returnUrl');

  if (returnUrl) {
    const safeReturnUrl = buildSafeReturnUrl(returnUrl, url);

    if (!safeReturnUrl) {
      return NextResponse.json(
        {
          error: 'returnUrl must stay on the same origin.'
        },
        {
          status: 400
        }
      );
    }

    safeReturnUrl.searchParams.set('paymentStatus', outcome.paymentStatus ?? 'PENDING');
    safeReturnUrl.searchParams.set('providerReference', providerReference);

    return NextResponse.redirect(safeReturnUrl);
  }

  return NextResponse.json(outcome);
}
