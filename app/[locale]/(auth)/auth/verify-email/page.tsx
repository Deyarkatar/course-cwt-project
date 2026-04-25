import Link from 'next/link';
import { redirect } from 'next/navigation';

import { AuthShell } from '@/components/layout/auth-shell';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { requestEmailVerificationAction } from '@/features/auth/actions';
import { verifyEmailWithToken } from '@/features/auth/recovery';
import { getUiCopy } from '@/features/localization/ui-copy';
import { buildLocalizedPath, type Locale } from '@/lib/localization/locales';

export default async function VerifyEmailPage({
  params,
  searchParams
}: {
  params: Promise<{ locale: Locale }>;
  searchParams?: Promise<{ error?: string; sent?: string; status?: string; token?: string }>;
}) {
  const { locale } = await params;
  const ui = getUiCopy(locale);
  const resolvedSearchParams = searchParams ? await searchParams : undefined;
  const token = typeof resolvedSearchParams?.token === 'string' ? resolvedSearchParams.token : '';

  if (token) {
    const outcome = await verifyEmailWithToken(token);

    if (outcome.status === 'success') {
      redirect(buildLocalizedPath(locale, '/auth/verify-email?status=verified'));
    }

    redirect(buildLocalizedPath(locale, `/auth/verify-email?error=${outcome.status === 'expired' ? 'expired-token' : 'invalid-token'}`));
  }

  const handleRequestEmailVerification = requestEmailVerificationAction.bind(null, locale);
  const successState = resolvedSearchParams?.sent === '1';
  const verifiedState = resolvedSearchParams?.status === 'verified';
  const errorMessages: Record<string, string> = {
    'invalid-input': ui.authVerifyEmail.errorInvalidInput,
    'expired-token': ui.authVerifyEmail.invalidTokenBody,
    'invalid-token': ui.authVerifyEmail.invalidTokenBody,
    default: ui.authVerifyEmail.errorDefault
  };
  const errorMessage = resolvedSearchParams?.error ? errorMessages[resolvedSearchParams.error] ?? ui.authVerifyEmail.errorDefault : null;

  if (verifiedState) {
    return (
      <AuthShell locale={locale} title={ui.authVerifyEmail.verifiedTitle} description={ui.authVerifyEmail.description}>
        <Card>
          <CardContent className="space-y-4 text-sm leading-6 text-muted-foreground">
            <p>{ui.authVerifyEmail.verifiedBody}</p>
            <Link className="inline-flex font-medium text-brand-700 underline-offset-4 hover:underline" href={buildLocalizedPath(locale, '/auth/sign-in')}>
              {ui.authVerifyEmail.backToSignIn}
            </Link>
          </CardContent>
        </Card>
      </AuthShell>
    );
  }

  if (successState) {
    return (
      <AuthShell locale={locale} title={ui.authVerifyEmail.sentTitle} description={ui.authVerifyEmail.description}>
        <Card>
          <CardContent className="space-y-4 text-sm leading-6 text-muted-foreground">
            <p>{ui.authVerifyEmail.sentBody}</p>
            <Link className="inline-flex font-medium text-brand-700 underline-offset-4 hover:underline" href={buildLocalizedPath(locale, '/auth/sign-in')}>
              {ui.authVerifyEmail.backToSignIn}
            </Link>
          </CardContent>
        </Card>
      </AuthShell>
    );
  }

  if (resolvedSearchParams?.error === 'expired-token' || resolvedSearchParams?.error === 'invalid-token') {
    return (
      <AuthShell locale={locale} title={ui.authVerifyEmail.invalidTokenTitle} description={ui.authVerifyEmail.description}>
        <Card>
          <CardContent className="space-y-4 text-sm leading-6 text-muted-foreground">
            <p>{ui.authVerifyEmail.invalidTokenBody}</p>
            <Link className="inline-flex font-medium text-brand-700 underline-offset-4 hover:underline" href={buildLocalizedPath(locale, '/auth/verify-email')}>
              {ui.authVerifyEmail.submitButton}
            </Link>
          </CardContent>
        </Card>
      </AuthShell>
    );
  }

  return (
    <AuthShell locale={locale} title={ui.authVerifyEmail.title} description={ui.authVerifyEmail.description}>
      <Card>
        <CardContent className="space-y-5">
          <p className="text-sm leading-6 text-muted-foreground">{ui.authVerifyEmail.body}</p>
          {errorMessage ? <p className="rounded-lg border border-brand-500/35 bg-brand-500/10 px-4 py-3 text-sm text-brand-700">{errorMessage}</p> : null}
          <form action={handleRequestEmailVerification} className="space-y-4">
            <label className="grid gap-2 text-sm font-medium text-muted-foreground">
              {ui.authVerifyEmail.emailLabel}
              <input className="rounded-lg border border-border bg-surface-soft px-4 py-3" name="email" type="email" placeholder={ui.authVerifyEmail.emailPlaceholder} />
            </label>
            <Button type="submit" className="w-full">
              {ui.authVerifyEmail.submitButton}
            </Button>
          </form>
        </CardContent>
      </Card>
    </AuthShell>
  );
}