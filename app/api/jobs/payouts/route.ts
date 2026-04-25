import { NextResponse } from 'next/server';

import { runScheduledPayoutReleaseCycle } from '@/features/finance/service';
import { requireInternalJobRequest } from '@/lib/server/job-auth';

export async function POST(request: Request) {
  try {
    requireInternalJobRequest(request.headers);
  } catch {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const result = await runScheduledPayoutReleaseCycle(undefined, {
    actorUserId: null,
    asOf: new Date(),
    currencyCode: 'IQD',
    notes: 'Scheduled payout batch created from due instructor earnings.'
  });

  return NextResponse.json({
    status: 'ok',
    releasedCandidates: result.releasedCandidates.length,
    payoutBatchId: result.payoutBatchId,
    payoutSettlementIds: result.payoutSettlementIds
  });
}
