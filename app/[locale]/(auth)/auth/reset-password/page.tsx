import Link from 'next/link';

import { AuthShell } from '@/components/layout/auth-shell';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { resetPasswordAction } from '@/features/auth/actions';
import { getUiCopy } from '@/features/localization/ui-copy';
import { buildLocalizedPath, type Locale } from '@/lib/localization/locales';

export default async function ResetPasswordPage({
  params,
  searchParams
}: {
  params: Promise<{ locale: Locale }>;
  searchParams?: Promise<{ error?: string; token?: string }>;
}) {
  const { locale } = await params;
  const ui = getUiCopy(locale);
  const resolvedSearchParams = searchParams ? await searchParams : undefined;
  const token = typeof resolvedSearchParams?.token === 'string' ? resolvedSearchParams.token : '';
  const errorMessages: Record<string, string> = {
    'invalid-input': ui.authPasswordReset.errorInvalidInput,
    'password-mismatch': ui.authPasswordReset.errorPasswordMismatch,
    'expired-token': ui.authPasswordReset.errorExpiredToken,
    'invalid-token': ui.authPasswordReset.errorInvalidToken,
    default: ui.authPasswordReset.errorDefault
  };
  const errorMessage = resolvedSearchParams?.error ? errorMessages[resolvedSearchParams.error] ?? ui.authPasswordReset.errorDefault : null;

  if (!token) {
    return (
      <AuthShell locale={locale} title={ui.authPasswordReset.tokenMissingTitle} description={ui.authPasswordReset.description}>
        <Card>
          <CardContent className="space-y-4 text-sm leading-6 text-muted-foreground">
            <p>{ui.authPasswordReset.tokenMissingBody}</p>
            <Link className="inline-flex font-medium text-brand-700 underline-offset-4 hover:underline" href={buildLocalizedPath(locale, '/auth/forgot-password')}>
              {ui.authForgotPassword.submitButton}
            </Link>
          </CardContent>
        </Card>
      </AuthShell>
    );
  }

  if (resolvedSearchParams?.error === 'expired-token' || resolvedSearchParams?.error === 'invalid-token') {
    return (
      <AuthShell locale={locale} title={ui.authPasswordReset.tokenInvalidTitle} description={ui.authPasswordReset.description}>
        <Card>
          <CardContent className="space-y-4 text-sm leading-6 text-muted-foreground">
            <p>{ui.authPasswordReset.tokenInvalidBody}</p>
            <Link className="inline-flex font-medium text-brand-700 underline-offset-4 hover:underline" href={buildLocalizedPath(locale, '/auth/forgot-password')}>
              {ui.authForgotPassword.submitButton}
            </Link>
          </CardContent>
        </Card>
      </AuthShell>
    );
  }

  const handleResetPassword = resetPasswordAction.bind(null, locale);

  return (
    <AuthShell locale={locale} title={ui.authPasswordReset.title} description={ui.authPasswordReset.description}>
      <Card>
        <CardContent className="space-y-5">
          <p className="text-sm leading-6 text-muted-foreground">{ui.authPasswordReset.body}</p>
          {errorMessage ? <p className="rounded-lg border border-brand-500/35 bg-brand-500/10 px-4 py-3 text-sm text-brand-700">{errorMessage}</p> : null}
          <form action={handleResetPassword} className="space-y-4">
            <input name="token" type="hidden" value={token} />
            <label className="grid gap-2 text-sm font-medium text-muted-foreground">
              {ui.authPasswordReset.passwordLabel}
              <input className="rounded-lg border border-border bg-surface-soft px-4 py-3" name="password" type="password" />
            </label>
            <label className="grid gap-2 text-sm font-medium text-muted-foreground">
              {ui.authPasswordReset.confirmPasswordLabel}
              <input className="rounded-lg border border-border bg-surface-soft px-4 py-3" name="confirmPassword" type="password" />
            </label>
            <Button type="submit" className="w-full">
              {ui.authPasswordReset.submitButton}
            </Button>
            <Link className="inline-flex text-sm font-medium text-brand-700 underline-offset-4 hover:underline" href={buildLocalizedPath(locale, '/auth/sign-in')}>
              {ui.authPasswordReset.backToSignIn}
            </Link>
          </form>
        </CardContent>
      </Card>
    </AuthShell>
  );
}