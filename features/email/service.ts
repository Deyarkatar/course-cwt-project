import { randomBytes, createHmac } from 'node:crypto';

import { buildLocalizedPath, normalizeLocale, type Locale } from '@/lib/localization/locales';

import { createConsoleEmailProvider } from '@/features/email/providers/console';
import { createSmtpEmailProvider } from '@/features/email/providers/smtp';
import type { EmailDeliveryResult, EmailProvider, OutboundEmailMessage } from '@/features/email/types';

const DEFAULT_APP_BASE_URL = 'http://localhost:3000';
const SMTP_DEFAULT_PORT = 587;

let cachedProvider: EmailProvider | null = null;

function getAppBaseUrl(): string {
  const appBaseUrl = process.env.APP_BASE_URL?.trim();

  if (appBaseUrl) {
    return appBaseUrl;
  }

  if (process.env.NODE_ENV === 'production') {
    throw new Error('APP_BASE_URL is required for email links in production.');
  }

  return DEFAULT_APP_BASE_URL;
}

function getEmailFromAddress(): string {
  const emailFrom = process.env.EMAIL_FROM?.trim();

  if (emailFrom) {
    return emailFrom;
  }

  if (process.env.NODE_ENV === 'production') {
    throw new Error('EMAIL_FROM is required when sending auth emails in production.');
  }

  return 'Kurd Courses <no-reply@localhost>';
}

function getSupportReplyTo(): string | undefined {
  const supportEmail = process.env.SUPPORT_EMAIL?.trim();
  return supportEmail || undefined;
}

function getEmailProvider(): EmailProvider {
  if (cachedProvider) {
    return cachedProvider;
  }

  const providerName = process.env.EMAIL_PROVIDER?.trim().toLowerCase();

  if (providerName === 'console' || (!providerName && process.env.NODE_ENV !== 'production')) {
    cachedProvider = createConsoleEmailProvider();
    return cachedProvider;
  }

  if (providerName === 'smtp') {
    const host = process.env.SMTP_HOST?.trim();

    if (!host) {
      throw new Error('SMTP_HOST is required when EMAIL_PROVIDER is set to smtp.');
    }

    const rawPort = process.env.SMTP_PORT?.trim();
    const parsedPort = rawPort ? Number.parseInt(rawPort, 10) : SMTP_DEFAULT_PORT;

    if (!Number.isFinite(parsedPort) || parsedPort <= 0) {
      throw new Error('SMTP_PORT must be a positive integer.');
    }

    const secure = process.env.SMTP_SECURE?.trim().toLowerCase() === 'true';
    const user = process.env.SMTP_USER?.trim() || undefined;
    const password = process.env.SMTP_PASSWORD?.trim() || undefined;

    if ((user && !password) || (!user && password)) {
      throw new Error('SMTP_USER and SMTP_PASSWORD must be configured together.');
    }

    cachedProvider = createSmtpEmailProvider({
      host,
      port: parsedPort,
      secure,
      user,
      password
    });

    return cachedProvider;
  }

  if (process.env.NODE_ENV === 'production') {
    throw new Error('EMAIL_PROVIDER must be configured to send auth emails in production.');
  }

  cachedProvider = createConsoleEmailProvider();
  return cachedProvider;
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function buildRecoveryLink(locale: Locale, route: string, token: string): string {
  const url = new URL(buildLocalizedPath(normalizeLocale(locale), route), getAppBaseUrl());
  url.searchParams.set('token', token);
  return url.toString();
}

function buildPasswordResetMessage(locale: Locale, token: string): OutboundEmailMessage {
  const resetUrl = buildRecoveryLink(locale, '/auth/reset-password', token);
  const from = getEmailFromAddress();
  const replyTo = getSupportReplyTo();

  return {
    from,
    to: '',
    replyTo,
    subject: 'Reset your Kurd Courses password',
    text: [
      'We received a request to reset your Kurd Courses password.',
      '',
      `Reset your password here: ${resetUrl}`,
      '',
      'If you did not request this, you can ignore this email.'
    ].join('\n'),
    html: [
      '<p>We received a request to reset your Kurd Courses password.</p>',
      `<p><a href="${escapeHtml(resetUrl)}">Reset your password</a></p>`,
      '<p>If you did not request this, you can ignore this email.</p>'
    ].join('')
  };
}

function buildEmailVerificationMessage(locale: Locale, token: string): OutboundEmailMessage {
  const verifyUrl = buildRecoveryLink(locale, '/auth/verify-email', token);
  const from = getEmailFromAddress();
  const replyTo = getSupportReplyTo();

  return {
    from,
    to: '',
    replyTo,
    subject: 'Verify your Kurd Courses email address',
    text: [
      'Welcome to Kurd Courses.',
      '',
      `Verify your email address here: ${verifyUrl}`,
      '',
      'If you did not create this account, you can ignore this email.'
    ].join('\n'),
    html: [
      '<p>Welcome to Kurd Courses.</p>',
      `<p><a href="${escapeHtml(verifyUrl)}">Verify your email address</a></p>`,
      '<p>If you did not create this account, you can ignore this email.</p>'
    ].join('')
  };
}

async function sendEmail(message: OutboundEmailMessage): Promise<EmailDeliveryResult> {
  const provider = getEmailProvider();
  return await provider.send(message);
}

export async function sendPasswordResetEmail(locale: Locale, to: string, token: string): Promise<EmailDeliveryResult> {
  return await sendEmail({
    ...buildPasswordResetMessage(locale, token),
    to
  });
}

export async function sendEmailVerificationEmail(locale: Locale, to: string, token: string): Promise<EmailDeliveryResult> {
  return await sendEmail({
    ...buildEmailVerificationMessage(locale, token),
    to
  });
}

export function hashRecoveryToken(type: string, token: string): string {
  const secret = process.env.AUTH_SECRET?.trim();

  if (!secret) {
    throw new Error('AUTH_SECRET is required for recovery token hashing.');
  }

  return createHmac('sha256', secret).update(`${type}:${token}`).digest('hex');
}

export function createRawRecoveryToken(): string {
  return randomBytes(32).toString('base64url');
}