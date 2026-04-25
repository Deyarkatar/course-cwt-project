type EnvironmentMode = 'local' | 'staging' | 'production';

type EnvironmentLike = Record<string, string | undefined>;

export interface EnvironmentValidationResult {
  mode: EnvironmentMode;
  issues: string[];
}

const PLACEHOLDER_PATTERNS = [
  /replace-with/i,
  /example\.com/i,
  /example\.invalid/i,
  /placeholder/i,
  /changeme/i,
  /change-me/i,
  /tbd/i,
  /todo/i,
  /dummy/i,
  /mock/i,
  /sample/i,
  /test-secret/i
];

function getEnvValue(env: EnvironmentLike, name: string): string | undefined {
  const value = env[name]?.trim();
  return value ? value : undefined;
}

function isPlaceholderValue(value: string): boolean {
  return PLACEHOLDER_PATTERNS.some((pattern) => pattern.test(value));
}

function isStrongSecret(value: string): boolean {
  return value.length >= 32 && !isPlaceholderValue(value);
}

function parseAbsoluteUrl(value: string): URL | null {
  try {
    return new URL(value);
  } catch {
    return null;
  }
}

function isLocalhost(hostname: string): boolean {
  return hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '[::1]';
}

function isRootPath(url: URL): boolean {
  return url.pathname === '/' || url.pathname === '';
}

function requiresHttps(mode: EnvironmentMode): boolean {
  return mode !== 'local';
}

function validateAppUrl(env: EnvironmentLike, name: 'APP_URL' | 'APP_BASE_URL', mode: EnvironmentMode, issues: string[]): URL | null {
  const rawValue = getEnvValue(env, name);

  if (!rawValue) {
    issues.push(`${name} is required.`);
    return null;
  }

  const url = parseAbsoluteUrl(rawValue);

  if (!url) {
    issues.push(`${name} must be a valid absolute URL.`);
    return null;
  }

  if (!isRootPath(url)) {
    issues.push(`${name} must be a root origin without a path.`);
  }

  if (requiresHttps(mode) && url.protocol !== 'https:') {
    issues.push(`${name} must use https in ${mode}.`);
  }

  if (mode !== 'local' && isPlaceholderValue(url.hostname)) {
    issues.push(`${name} must use a real deployed domain in staging and production.`);
  }

  return url;
}

function validateEmailLikeValue(
  env: EnvironmentLike,
  name: 'SUPPORT_EMAIL' | 'EMAIL_FROM',
  mode: EnvironmentMode,
  issues: string[]
): void {
  const rawValue = getEnvValue(env, name);

  if (!rawValue) {
    issues.push(`${name} is required.`);
    return;
  }

  if (!rawValue.includes('@')) {
    issues.push(`${name} must include an email address.`);
    return;
  }

  if (mode !== 'local' && isPlaceholderValue(rawValue)) {
    issues.push(`${name} must use a real inbox or sender address in staging and production.`);
  }
}

function validatePostgresUrl(env: EnvironmentLike, mode: EnvironmentMode, issues: string[]): void {
  const rawValue = getEnvValue(env, 'DATABASE_URL');

  if (!rawValue) {
    issues.push('DATABASE_URL is required.');
    return;
  }

  if (!/^postgres(?:ql)?:\/\//i.test(rawValue)) {
    issues.push('DATABASE_URL must be a PostgreSQL connection string.');
    return;
  }

  const parsedUrl = parseAbsoluteUrl(rawValue);

  if (!parsedUrl) {
    issues.push('DATABASE_URL must be a valid absolute URL.');
    return;
  }

  if (mode !== 'local' && isLocalhost(parsedUrl.hostname)) {
    issues.push('DATABASE_URL must use a real database host in staging and production.');
  }
}

function validateStrongSecret(env: EnvironmentLike, name: 'AUTH_SECRET' | 'INTERNAL_JOB_SECRET', issues: string[]): void {
  const rawValue = getEnvValue(env, name);

  if (!rawValue) {
    issues.push(`${name} is required.`);
    return;
  }

  if (!isStrongSecret(rawValue)) {
    issues.push(`${name} must be at least 32 characters long and not a placeholder.`);
  }
}

function validateEmailProvider(env: EnvironmentLike, mode: EnvironmentMode, issues: string[]): string | undefined {
  const rawValue = getEnvValue(env, 'EMAIL_PROVIDER');
  const provider = rawValue?.toLowerCase();

  if (mode === 'local') {
    if (provider && provider !== 'console' && provider !== 'smtp') {
      issues.push('EMAIL_PROVIDER must be either console or smtp.');
    }

    return provider;
  }

  if (!provider) {
    issues.push('EMAIL_PROVIDER is required in staging and production and must be set to smtp.');
    return provider;
  }

  if (provider !== 'smtp') {
    issues.push('EMAIL_PROVIDER must be set to smtp in staging and production.');
  }

  return provider;
}

function validateSmtpSettings(env: EnvironmentLike, mode: EnvironmentMode, issues: string[], provider: string | undefined): void {
  if (provider !== 'smtp') {
    return;
  }

  const host = getEnvValue(env, 'SMTP_HOST');
  const port = getEnvValue(env, 'SMTP_PORT');
  const user = getEnvValue(env, 'SMTP_USER');
  const password = getEnvValue(env, 'SMTP_PASSWORD');

  if (!host) {
    issues.push('SMTP_HOST is required when EMAIL_PROVIDER is smtp.');
  }

  if (!port) {
    issues.push('SMTP_PORT is required when EMAIL_PROVIDER is smtp.');
  } else if (!Number.isInteger(Number(port)) || Number(port) <= 0) {
    issues.push('SMTP_PORT must be a positive integer.');
  }

  if (!user) {
    issues.push('SMTP_USER is required when EMAIL_PROVIDER is smtp.');
  }

  if (!password) {
    issues.push('SMTP_PASSWORD is required when EMAIL_PROVIDER is smtp.');
  } else if (!isStrongSecret(password)) {
    issues.push('SMTP_PASSWORD must be a strong secret value.');
  }

  const secure = getEnvValue(env, 'SMTP_SECURE');
  if (secure && secure !== 'true' && secure !== 'false') {
    issues.push('SMTP_SECURE must be true or false when it is set.');
  }

  if (host && isPlaceholderValue(host) && mode !== 'local') {
    issues.push('SMTP_HOST must be a real SMTP host in staging and production.');
  }
}

function validateFibSettings(env: EnvironmentLike, appUrl: URL | null, mode: EnvironmentMode, issues: string[]): void {
  if (mode === 'local') {
    return;
  }

  const baseUrlRaw = getEnvValue(env, 'FIB_API_BASE_URL');
  const webhookSecret = getEnvValue(env, 'FIB_WEBHOOK_SECRET');
  const callbackUrlRaw = getEnvValue(env, 'FIB_CALLBACK_URL');
  const webhookUrlRaw = getEnvValue(env, 'FIB_WEBHOOK_URL');

  if (!baseUrlRaw) {
    issues.push('FIB_API_BASE_URL is required in staging and production.');
  } else {
    const baseUrl = parseAbsoluteUrl(baseUrlRaw);

    if (!baseUrl) {
      issues.push('FIB_API_BASE_URL must be a valid absolute URL.');
    } else {
      if (requiresHttps(mode) && baseUrl.protocol !== 'https:') {
        issues.push('FIB_API_BASE_URL must use https in staging and production.');
      }

      if (!isRootPath(baseUrl)) {
        issues.push('FIB_API_BASE_URL must be a root origin without a path.');
      }

      if (isPlaceholderValue(baseUrl.hostname)) {
        issues.push('FIB_API_BASE_URL must use a real provider endpoint in staging and production.');
      }
    }
  }

  if (!webhookSecret) {
    issues.push('FIB_WEBHOOK_SECRET is required in staging and production.');
  } else if (!isStrongSecret(webhookSecret)) {
    issues.push('FIB_WEBHOOK_SECRET must be a strong secret value.');
  }

  if (!callbackUrlRaw) {
    issues.push('FIB_CALLBACK_URL is required in staging and production.');
  } else {
    const callbackUrl = parseAbsoluteUrl(callbackUrlRaw);

    if (!callbackUrl) {
      issues.push('FIB_CALLBACK_URL must be a valid absolute URL.');
    } else {
      if (requiresHttps(mode) && callbackUrl.protocol !== 'https:') {
        issues.push('FIB_CALLBACK_URL must use https in staging and production.');
      }

      if (appUrl && callbackUrl.origin !== appUrl.origin) {
        issues.push('FIB_CALLBACK_URL must match the APP_URL origin.');
      }

      if (callbackUrl.pathname !== '/api/callbacks/fib/payment') {
        issues.push('FIB_CALLBACK_URL must point to /api/callbacks/fib/payment.');
      }
    }
  }

  if (!webhookUrlRaw) {
    issues.push('FIB_WEBHOOK_URL is required in staging and production.');
  } else {
    const webhookUrl = parseAbsoluteUrl(webhookUrlRaw);

    if (!webhookUrl) {
      issues.push('FIB_WEBHOOK_URL must be a valid absolute URL.');
    } else {
      if (requiresHttps(mode) && webhookUrl.protocol !== 'https:') {
        issues.push('FIB_WEBHOOK_URL must use https in staging and production.');
      }

      if (appUrl && webhookUrl.origin !== appUrl.origin) {
        issues.push('FIB_WEBHOOK_URL must match the APP_URL origin.');
      }

      if (webhookUrl.pathname !== '/api/webhooks/fib/payment') {
        issues.push('FIB_WEBHOOK_URL must point to /api/webhooks/fib/payment.');
      }
    }
  }

  const bearerToken = getEnvValue(env, 'FIB_BEARER_TOKEN');
  const apiKey = getEnvValue(env, 'FIB_API_KEY');
  const clientId = getEnvValue(env, 'FIB_CLIENT_ID');
  const clientSecret = getEnvValue(env, 'FIB_CLIENT_SECRET');

  if (!bearerToken && !apiKey && !(clientId && clientSecret)) {
    issues.push('FIB credentials require FIB_BEARER_TOKEN, FIB_API_KEY, or both FIB_CLIENT_ID and FIB_CLIENT_SECRET.');
  }

  if ((clientId && !clientSecret) || (!clientId && clientSecret)) {
    issues.push('FIB_CLIENT_ID and FIB_CLIENT_SECRET must be configured together.');
  }

  if (bearerToken && !isStrongSecret(bearerToken)) {
    issues.push('FIB_BEARER_TOKEN must be a strong secret value.');
  }

  if (apiKey && !isStrongSecret(apiKey)) {
    issues.push('FIB_API_KEY must be a strong secret value.');
  }

  if (clientId && isPlaceholderValue(clientId)) {
    issues.push('FIB_CLIENT_ID must not be a placeholder value.');
  }

  if (clientSecret && !isStrongSecret(clientSecret)) {
    issues.push('FIB_CLIENT_SECRET must be a strong secret value.');
  }
}

export function resolveEnvironmentMode(env: EnvironmentLike = process.env, argv: string[] = process.argv.slice(2)): EnvironmentMode {
  const cliModeArgumentIndex = argv.findIndex((argument) => argument === '--mode' || argument.startsWith('--mode='));

  if (cliModeArgumentIndex >= 0) {
    const modeArgument = argv[cliModeArgumentIndex];

    if (modeArgument.startsWith('--mode=')) {
      const modeValue = modeArgument.slice('--mode='.length);

      if (modeValue === 'local' || modeValue === 'staging' || modeValue === 'production') {
        return modeValue;
      }
    } else {
      const modeValue = argv[cliModeArgumentIndex + 1];

      if (modeValue === 'local' || modeValue === 'staging' || modeValue === 'production') {
        return modeValue;
      }
    }
  }

  const explicitMode = getEnvValue(env, 'ENV_CHECK_MODE') ?? getEnvValue(env, 'APP_ENV') ?? getEnvValue(env, 'DEPLOYMENT_ENV');

  if (explicitMode === 'local' || explicitMode === 'staging' || explicitMode === 'production') {
    return explicitMode;
  }

  return env.NODE_ENV === 'production' ? 'production' : 'local';
}

export function collectEnvironmentIssues(env: EnvironmentLike = process.env, mode: EnvironmentMode = resolveEnvironmentMode(env)): EnvironmentValidationResult {
  const issues: string[] = [];

  validatePostgresUrl(env, mode, issues);
  validateStrongSecret(env, 'AUTH_SECRET', issues);
  validateStrongSecret(env, 'INTERNAL_JOB_SECRET', issues);
  validateEmailLikeValue(env, 'SUPPORT_EMAIL', mode, issues);
  validateEmailLikeValue(env, 'EMAIL_FROM', mode, issues);

  const appUrl = validateAppUrl(env, 'APP_URL', mode, issues);
  const appBaseUrl = validateAppUrl(env, 'APP_BASE_URL', mode, issues);

  if (appUrl && appBaseUrl && appUrl.origin !== appBaseUrl.origin) {
    issues.push('APP_URL and APP_BASE_URL must match the same origin.');
  }

  const emailProvider = validateEmailProvider(env, mode, issues);
  validateSmtpSettings(env, mode, issues, emailProvider);
  validateFibSettings(env, appUrl, mode, issues);

  return {
    mode,
    issues
  };
}

export function validateEnvironment(env: EnvironmentLike = process.env, mode: EnvironmentMode = resolveEnvironmentMode(env)): EnvironmentValidationResult {
  const result = collectEnvironmentIssues(env, mode);

  if (result.issues.length > 0) {
    const message = [`Environment validation failed for ${result.mode}.`];
    message.push(...result.issues.map((issue) => `- ${issue}`));
    throw new Error(message.join('\n'));
  }

  return result;
}
