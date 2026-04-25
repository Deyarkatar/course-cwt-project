import { NextResponse } from 'next/server';

import { cleanupExpiredAuthTokens } from '@/features/auth/token-cleanup';
import { requireInternalJobRequest } from '@/lib/server/job-auth';

export async function POST(request: Request) {
  try {
    requireInternalJobRequest(request.headers);
  } catch {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const result = await cleanupExpiredAuthTokens();

  return NextResponse.json({
    status: 'ok',
    deletedCount: result.deletedCount,
    remainingExpiredCount: result.remainingExpiredCount,
    cutoff: result.cutoff.toISOString(),
    batchSize: result.batchSize
  });
}
