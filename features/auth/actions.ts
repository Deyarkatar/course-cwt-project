'use server';

import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { z } from 'zod';

import type { UserRoleName } from '@/features/auth/types';
import {
  clearCurrentSessionCookie,
  createSessionForUser,
  getCurrentSessionId,
  getDefaultDashboardPath,
  hashPassword,
  setCurrentSessionCookie,
  verifyPassword
} from '@/lib/server/auth';
import { buildLocalizedPath, normalizeLocale } from '@/lib/localization/locales';
import { prisma } from '@/lib/server/prisma';
import type { Locale } from '@/lib/localization/locales';

import {
  requestEmailVerificationEmail,
  requestPasswordResetEmail,
  resetPasswordWithToken,
  sendWelcomeVerificationEmail
} from '@/features/auth/recovery';

const signInSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1).max(200)
});

const signUpSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(12).max(200)
});

const requestPasswordResetSchema = z.object({
  email: z.string().trim().toLowerCase().email()
});

const requestEmailVerificationSchema = z.object({
  email: z.string().trim().toLowerCase().email()
});

const resetPasswordSchema = z
  .object({
    token: z.string().min(1).max(256),
    password: z.string().min(12).max(200),
    confirmPassword: z.string().min(12).max(200)
  })
  .refine((value) => value.password === value.confirmPassword, {
    message: 'password-mismatch',
    path: ['confirmPassword']
  });

function readFormValue(formData: FormData, fieldName: string): string {
  const value = formData.get(fieldName);

  if (typeof value !== 'string') {
    return '';
  }

  return value.trim();
}

function redirectToAuthRoute(locale: Locale, route: string, errorCode: string): never {
  redirect(buildLocalizedPath(locale, `${route}?error=${encodeURIComponent(errorCode)}`));
}

function redirectToAuthRouteWithSearchParams(locale: Locale, route: string, searchParams: Record<string, string | undefined>): never {
  const urlSearchParams = new URLSearchParams();

  for (const [key, value] of Object.entries(searchParams)) {
    if (value) {
      urlSearchParams.set(key, value);
    }
  }

  const queryString = urlSearchParams.toString();
  redirect(buildLocalizedPath(locale, queryString ? `${route}?${queryString}` : route));
}

function redirectToDashboard(locale: Locale, roles: readonly UserRoleName[]): never {
  redirect(buildLocalizedPath(locale, getDefaultDashboardPath(roles)));
}

async function readRecoveryRequestMetadata(locale: Locale) {
  const requestHeaders = await headers();

  return {
    locale,
    userAgent: requestHeaders.get('user-agent'),
    ipAddress: requestHeaders.get('x-forwarded-for')?.split(',')[0]?.trim() ?? requestHeaders.get('x-real-ip')
  };
}

export async function signInAction(locale: Locale, formData: FormData): Promise<void> {
  const requestLocale = normalizeLocale(locale);
  const parsedInput = signInSchema.safeParse({
    email: readFormValue(formData, 'email'),
    password: readFormValue(formData, 'password')
  });

  if (!parsedInput.success) {
    redirectToAuthRoute(requestLocale, '/auth/sign-in', 'invalid-input');
  }

  const user = await prisma.user.findUnique({
    where: {
      email: parsedInput.data.email
    },
    include: {
      roles: {
        include: {
          role: true
        }
      }
    }
  });

  if (!user || !user.passwordHash) {
    redirectToAuthRoute(requestLocale, '/auth/sign-in', 'invalid-credentials');
  }

  if (user.status !== 'ACTIVE') {
    redirectToAuthRoute(requestLocale, '/auth/sign-in', 'account-disabled');
  }

  const passwordMatches = await verifyPassword(parsedInput.data.password, user.passwordHash);

  if (!passwordMatches) {
    redirectToAuthRoute(requestLocale, '/auth/sign-in', 'invalid-credentials');
  }

  const roleNames = user.roles.map((assignment) => assignment.role.name as UserRoleName);

  if (roleNames.length === 0) {
    redirectToAuthRoute(requestLocale, '/auth/sign-in', 'missing-role');
  }

  const session = await createSessionForUser(user.id);
  await setCurrentSessionCookie(session.id, session.expiresAt);

  redirectToDashboard(requestLocale, roleNames);
}

export async function signUpAction(locale: Locale, formData: FormData): Promise<void> {
  const requestLocale = normalizeLocale(locale);
  const parsedInput = signUpSchema.safeParse({
    fullName: readFormValue(formData, 'fullName'),
    email: readFormValue(formData, 'email'),
    password: readFormValue(formData, 'password')
  });

  if (!parsedInput.success) {
    redirectToAuthRoute(requestLocale, '/auth/sign-up', 'invalid-input');
  }

  const existingUser = await prisma.user.findUnique({
    where: {
      email: parsedInput.data.email
    }
  });

  if (existingUser) {
    redirectToAuthRoute(requestLocale, '/auth/sign-up', 'email-in-use');
  }

  const studentRole = await prisma.role.upsert({
    where: {
      name: 'STUDENT'
    },
    update: {},
    create: {
      name: 'STUDENT'
    }
  });

  const passwordHash = await hashPassword(parsedInput.data.password);

  const user = await prisma.$transaction(async (transaction) => {
    const createdUser = await transaction.user.create({
      data: {
        email: parsedInput.data.email,
        fullName: parsedInput.data.fullName,
        passwordHash,
        status: 'ACTIVE'
      }
    });

    await transaction.userRole.create({
      data: {
        userId: createdUser.id,
        roleId: studentRole.id
      }
    });

    return createdUser;
  });

  const recoveryMetadata = await readRecoveryRequestMetadata(requestLocale);

  try {
    await sendWelcomeVerificationEmail(user.id, user.email, requestLocale, recoveryMetadata);
  } catch (error) {
    console.error('Failed to send verification email after sign-up', {
      userId: user.id,
      error: error instanceof Error ? error.message : 'unknown-error'
    });
  }

  const session = await createSessionForUser(user.id);
  await setCurrentSessionCookie(session.id, session.expiresAt);

  redirectToDashboard(requestLocale, ['STUDENT']);
}

export async function requestPasswordResetAction(locale: Locale, formData: FormData): Promise<void> {
  const requestLocale = normalizeLocale(locale);
  const parsedInput = requestPasswordResetSchema.safeParse({
    email: readFormValue(formData, 'email')
  });

  if (!parsedInput.success) {
    redirectToAuthRoute(requestLocale, '/auth/forgot-password', 'invalid-input');
  }

  try {
    await requestPasswordResetEmail(parsedInput.data.email, requestLocale, await readRecoveryRequestMetadata(requestLocale));
  } catch (error) {
    console.error('Failed to send password reset email', {
      email: parsedInput.data.email,
      error: error instanceof Error ? error.message : 'unknown-error'
    });

    redirectToAuthRoute(requestLocale, '/auth/forgot-password', 'default');
  }

  redirectToAuthRouteWithSearchParams(requestLocale, '/auth/forgot-password', {
    sent: '1'
  });
}

export async function requestEmailVerificationAction(locale: Locale, formData: FormData): Promise<void> {
  const requestLocale = normalizeLocale(locale);
  const parsedInput = requestEmailVerificationSchema.safeParse({
    email: readFormValue(formData, 'email')
  });

  if (!parsedInput.success) {
    redirectToAuthRoute(requestLocale, '/auth/verify-email', 'invalid-input');
  }

  try {
    await requestEmailVerificationEmail(parsedInput.data.email, requestLocale, await readRecoveryRequestMetadata(requestLocale));
  } catch (error) {
    console.error('Failed to send verification email', {
      email: parsedInput.data.email,
      error: error instanceof Error ? error.message : 'unknown-error'
    });

    redirectToAuthRoute(requestLocale, '/auth/verify-email', 'default');
  }

  redirectToAuthRouteWithSearchParams(requestLocale, '/auth/verify-email', {
    sent: '1'
  });
}

export async function resetPasswordAction(locale: Locale, formData: FormData): Promise<void> {
  const requestLocale = normalizeLocale(locale);
  const parsedInput = resetPasswordSchema.safeParse({
    token: readFormValue(formData, 'token'),
    password: readFormValue(formData, 'password'),
    confirmPassword: readFormValue(formData, 'confirmPassword')
  });

  if (!parsedInput.success) {
    const hasMismatch = parsedInput.error.issues.some((issue) => issue.message === 'password-mismatch');
    redirectToAuthRoute(requestLocale, '/auth/reset-password', hasMismatch ? 'password-mismatch' : 'invalid-input');
  }

  const outcome = await resetPasswordWithToken(parsedInput.data.token, parsedInput.data.password);

  if (outcome.status !== 'success') {
    redirectToAuthRoute(requestLocale, '/auth/reset-password', outcome.status === 'expired' ? 'expired-token' : 'invalid-token');
  }

  redirectToAuthRouteWithSearchParams(requestLocale, '/auth/sign-in', {
    success: 'password-reset'
  });
}

export async function signOutAction(locale: Locale): Promise<void> {
  const requestLocale = normalizeLocale(locale);
  const sessionId = await getCurrentSessionId();

  if (sessionId) {
    await prisma.session.deleteMany({
      where: {
        id: sessionId
      }
    });
  }

  await clearCurrentSessionCookie();
  redirect(buildLocalizedPath(requestLocale, '/auth/sign-in'));
}
