import { Button } from '@/components/ui/button';
import { AuthShell } from '@/components/layout/auth-shell';
import { signInAction } from '@/features/auth/actions';
import { getUiCopy } from '@/features/localization/ui-copy';
import { type Locale } from '@/lib/localization/locales';

export default async function SignInPage({
  params,
  searchParams
}: {
  params: Promise<{ locale: Locale }>;
  searchParams?: Promise<{ error?: string; success?: string }>;
}) {
  const { locale } = await params;
  const ui = getUiCopy(locale);
  const resolvedSearchParams = searchParams ? await searchParams : undefined;
  const handleSignIn = signInAction.bind(null, locale);
  const signInErrorMessages: Record<string, string> = {
    'invalid-input': ui.authSignIn.errorInvalidInput,
    'invalid-credentials': ui.authSignIn.errorInvalidCredentials,
    'account-disabled': ui.authSignIn.errorAccountDisabled,
    'missing-role': ui.authSignIn.errorMissingRole
  };
  const errorMessage = resolvedSearchParams?.error ? signInErrorMessages[resolvedSearchParams.error] ?? ui.authSignIn.errorDefault : null;
  const successMessage = resolvedSearchParams?.success === 'password-reset' ? ui.authSignIn.successPasswordReset : null;

  return (
    <AuthShell
      locale={locale}
      title={ui.authSignIn.title}
      description={ui.authSignIn.description}
    >
      <form action={handleSignIn} className="space-y-4">
        {successMessage ? <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">{successMessage}</p> : null}
        {errorMessage ? <p className="rounded-lg border border-brand-500/35 bg-brand-500/10 px-4 py-3 text-sm text-brand-700">{errorMessage}</p> : null}
        <label className="grid gap-2 text-sm font-medium text-muted-foreground">
          {ui.authSignIn.emailLabel}
          <input className="rounded-lg border border-border bg-surface-soft px-4 py-3" name="email" type="email" placeholder={ui.authSignIn.emailPlaceholder} />
        </label>
        <label className="grid gap-2 text-sm font-medium text-muted-foreground">
          {ui.authSignIn.passwordLabel}
          <input className="rounded-lg border border-border bg-surface-soft px-4 py-3" name="password" type="password" placeholder={ui.authSignIn.passwordPlaceholder} />
        </label>
        <Button type="submit" className="w-full">
          {ui.authSignIn.submitButton}
        </Button>
      </form>
    </AuthShell>
  );
}
