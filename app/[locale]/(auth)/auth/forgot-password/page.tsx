import Link from 'next/link';

import { AuthShell } from '@/components/layout/auth-shell';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { requestPasswordResetAction } from '@/features/auth/actions';
import { getUiCopy } from '@/features/localization/ui-copy';
import { buildLocalizedPath, type Locale } from '@/lib/localization/locales';

export default async function ForgotPasswordPage({
  params,
  searchParams
}: {
  params: Promise<{ locale: Locale }>;
  searchParams?: Promise<{ error?: string; sent?: string }>;
}) {
  const { locale } = await params;
  const ui = getUiCopy(locale);
  const resolvedSearchParams = searchParams ? await searchParams : undefined;
  const handleRequestPasswordReset = requestPasswordResetAction.bind(null, locale);
  const errorMessages: Record<string, string> = {
    'invalid-input': ui.authForgotPassword.errorInvalidInput,
    default: ui.authForgotPassword.errorDefault
  };
  const errorMessage = resolvedSearchParams?.error ? errorMessages[resolvedSearchParams.error] ?? ui.authForgotPassword.errorDefault : null;
  const successState = resolvedSearchParams?.sent === '1';

  return (
    <AuthShell locale={locale} title={ui.authForgotPassword.title} description={ui.authForgotPassword.description}>
      <Card>
        <CardContent className="space-y-5">
          {successState ? (
            <div className="space-y-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-4 text-emerald-950">
              <p className="text-sm font-semibold">{ui.authForgotPassword.sentTitle}</p>
              <p className="text-sm leading-6">{ui.authForgotPassword.sentBody}</p>
              <Link className="inline-flex text-sm font-medium text-brand-700 underline-offset-4 hover:underline" href={buildLocalizedPath(locale, '/auth/sign-in')}>
                {ui.authForgotPassword.backToSignIn}
              </Link>
            </div>
          ) : (
            <>
              <p className="text-sm leading-6 text-muted-foreground">{ui.authForgotPassword.body}</p>
              {errorMessage ? <p className="rounded-lg border border-brand-500/35 bg-brand-500/10 px-4 py-3 text-sm text-brand-700">{errorMessage}</p> : null}
              <form action={handleRequestPasswordReset} className="space-y-4">
                <label className="grid gap-2 text-sm font-medium text-muted-foreground">
                  {ui.authForgotPassword.emailLabel}
                  <input className="rounded-lg border border-border bg-surface-soft px-4 py-3" name="email" type="email" placeholder={ui.authForgotPassword.emailPlaceholder} />
                </label>
                <Button type="submit" className="w-full">
                  {ui.authForgotPassword.submitButton}
                </Button>
              </form>
            </>
          )}
        </CardContent>
      </Card>
    </AuthShell>
  );
}