export function requireInternalJobRequest(headers: Headers): void {
  const expectedSecret = process.env.INTERNAL_JOB_SECRET?.trim();

  if (!expectedSecret) {
    throw new Error('INTERNAL_JOB_SECRET is required to protect internal job routes.');
  }

  const providedSecret = headers.get('x-kurd-job-secret')?.trim();

  if (!providedSecret || providedSecret !== expectedSecret) {
    throw new Error('Unauthorized internal job request.');
  }
}
