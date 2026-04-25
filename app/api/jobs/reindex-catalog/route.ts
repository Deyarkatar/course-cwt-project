import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';

import { supportedLocales, buildLocalizedPath } from '@/lib/localization/locales';
import { requireInternalJobRequest } from '@/lib/server/job-auth';

export async function POST(request: Request) {
  try {
    requireInternalJobRequest(request.headers);
  } catch {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  for (const locale of supportedLocales) {
    revalidatePath(buildLocalizedPath(locale));
    revalidatePath(buildLocalizedPath(locale, '/courses'));
    revalidatePath(buildLocalizedPath(locale, '/instructors'));
  }

  return NextResponse.json({
    status: 'ok',
    revalidatedLocales: supportedLocales.length
  });
}
