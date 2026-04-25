import { Button } from '@/components/ui/button';
import { AuthShell } from '@/components/layout/auth-shell';
import { signUpAction } from '@/features/auth/actions';
import { getUiCopy } from '@/features/localization/ui-copy';
import { type Locale } from '@/lib/localization/locales';

export default async function SignUpPage({
  params,
  searchParams
}: {
  params: Promise<{ locale: Locale }>;
  searchParams?: Promise<{ error?: string }>;
}) {
  const { locale } = await params;
  const ui = getUiCopy(locale);
  const resolvedSearchParams = searchParams ? await searchParams : undefined;
  const handleSignUp = signUpAction.bind(null, locale);
  const signUpErrorMessages: Record<string, string> = {
    'invalid-input': ui.authSignUp.errorInvalidInput,
    'email-in-use': ui.authSignUp.errorEmailInUse
  };
  const errorMessage = resolvedSearchParams?.error ? signUpErrorMessages[resolvedSearchParams.error] ?? ui.authSignUp.errorDefault : null;

  return (
    <AuthShell
      locale={locale}
      title={ui.authSignUp.title}
      description={ui.authSignUp.description}
    >
      <form action={handleSignUp} className="space-y-4">
        {errorMessage ? <p className="rounded-lg border border-brand-500/35 bg-brand-500/10 px-4 py-3 text-sm text-brand-700">{errorMessage}</p> : null}
        <label className="grid gap-2 text-sm font-medium text-muted-foreground">
          {ui.authSignUp.fullNameLabel}
          <input className="rounded-lg border border-border bg-surface-soft px-4 py-3" name="fullName" placeholder={ui.authSignUp.fullNamePlaceholder} />
        </label>
        <label className="grid gap-2 text-sm font-medium text-muted-foreground">
          {ui.authSignUp.emailLabel}
          <input className="rounded-lg border border-border bg-surface-soft px-4 py-3" name="email" type="email" placeholder={ui.authSignUp.emailPlaceholder} />
        </label>
        <label className="grid gap-2 text-sm font-medium text-muted-foreground">
          {ui.authSignUp.passwordLabel}
          <input className="rounded-lg border border-border bg-surface-soft px-4 py-3" name="password" type="password" placeholder={ui.authSignUp.passwordPlaceholder} />
        </label>
        <p className="text-sm leading-6 text-muted-foreground">{ui.authSignUp.verificationNote}</p>
        <Button type="submit" className="w-full">
          {ui.authSignUp.submitButton}
        </Button>
      </form>
    </AuthShell>
  );
}
