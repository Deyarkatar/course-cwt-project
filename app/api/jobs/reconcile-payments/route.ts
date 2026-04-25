import { NextResponse } from 'next/server';

import { prisma } from '@/lib/server/prisma';
import { requireInternalJobRequest } from '@/lib/server/job-auth';
import { reconcilePaymentByProviderReference } from '@/features/payments/service';

export async function POST(request: Request) {
  try {
    requireInternalJobRequest(request.headers);
  } catch {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const pendingPayments = await prisma.payment.findMany({
    where: {
      status: {
        in: ['CREATED', 'AWAITING_PAYMENT', 'AUTHORIZED']
      }
    },
    select: {
      providerCode: true,
      providerReference: true
    },
    take: 100
  });

  const results = [];

  for (const payment of pendingPayments) {
    const result = await reconcilePaymentByProviderReference({
      providerCode: payment.providerCode,
      providerReference: payment.providerReference
    });

    results.push(result);
  }

  return NextResponse.json({
    status: 'ok',
    processed: results.length,
    results
  });
}
