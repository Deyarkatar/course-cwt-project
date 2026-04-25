import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { createHmac, randomBytes, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

import { canAccessDashboard, canManageOwnedResource } from '@/features/auth/permissions';
import type { DashboardScope, SessionUser, UserRoleName } from '@/features/auth/types';
import { buildLocalizedPath, defaultLocale, normalizeLocale, type Locale } from '@/lib/localization/locales';
import { prisma } from '@/lib/server/prisma';

const scrypt = promisify(scryptCallback);
const DEFAULT_SESSION_TTL_DAYS = 14;
const DEFAULT_SESSION_COOKIE_NAME = 'kurd_session';

function getSessionCookieName(): string {
  return process.env.AUTH_SESSION_COOKIE_NAME?.trim() || DEFAULT_SESSION_COOKIE_NAME;
}

function getSessionTtlDays(): number {
  const parsedValue = Number.parseInt(process.env.AUTH_SESSION_TTL_DAYS ?? `${DEFAULT_SESSION_TTL_DAYS}`, 10);
  return Number.isFinite(parsedValue) && parsedValue > 0 ? parsedValue : DEFAULT_SESSION_TTL_DAYS;
}

export function getAuthSecret(): string {
  const secret = process.env.AUTH_SECRET?.trim();

  if (!secret) {
    throw new Error('AUTH_SECRET is required for session signing.');
  }

  return secret;
}

function signSessionId(sessionId: string): string {
  const signature = createHmac('sha256', getAuthSecret()).update(sessionId).digest('hex');
  return `${sessionId}.${signature}`;
}

function verifySignedSessionValue(rawSessionValue: string | undefined): string | null {
  if (!rawSessionValue) {
    return null;
  }

  const [sessionId, signature] = rawSessionValue.split('.');

  if (!sessionId || !signature) {
    return null;
  }

  const expectedSignature = createHmac('sha256', getAuthSecret()).update(sessionId).digest('hex');
  const expectedBytes = Buffer.from(expectedSignature, 'hex');
  const actualBytes = Buffer.from(signature, 'hex');

  if (expectedBytes.length === 0 || expectedBytes.length !== actualBytes.length) {
    return null;
  }

  if (!timingSafeEqual(expectedBytes, actualBytes)) {
    return null;
  }

  return sessionId;
}

async function getRequestLocale(): Promise<Locale> {
  const requestHeaders = await headers();
  return normalizeLocale(requestHeaders.get('x-kurd-locale') ?? defaultLocale);
}

async function getCookieStore() {
  return await cookies();
}

async function loadSessionUser(sessionId: string): Promise<SessionUser | null> {
  const now = new Date();

  const sessionRecord = await prisma.session.findUnique({
    where: {
      id: sessionId
    },
    include: {
      user: {
        include: {
          roles: {
            include: {
              role: true
            }
          }
        }
      }
    }
  });

  if (!sessionRecord) {
    return null;
  }

  if (sessionRecord.expiresAt <= now) {
    await prisma.session.deleteMany({
      where: {
        id: sessionId
      }
    });
    return null;
  }

  if (sessionRecord.user.status !== 'ACTIVE') {
    return null;
  }

  const roleNames = sessionRecord.user.roles.map((assignment) => assignment.role.name as UserRoleName);

  if (roleNames.length === 0) {
    return null;
  }

  await prisma.session
    .update({
      where: {
        id: sessionId
      },
      data: {
        lastSeenAt: now
      }
    })
    .catch(() => undefined);

  const locale = await getRequestLocale();

  return {
    id: sessionRecord.user.id,
    email: sessionRecord.user.email,
    fullName: sessionRecord.user.fullName,
    locale,
    roles: roleNames
  };
}

function getSessionCookieOptions(expiresAt: Date) {
  return {
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    expires: expiresAt
  };
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString('hex');
  const derivedKey = (await scrypt(password, salt, 64)) as Buffer;
  return `scrypt$${salt}$${derivedKey.toString('hex')}`;
}

export async function verifyPassword(password: string, storedPasswordHash: string): Promise<boolean> {
  const [scheme, salt, hash] = storedPasswordHash.split('$');

  if (scheme !== 'scrypt' || !salt || !hash) {
    return false;
  }

  const derivedKey = (await scrypt(password, salt, 64)) as Buffer;
  const expectedBytes = Buffer.from(hash, 'hex');
  const actualBytes = Buffer.from(derivedKey);

  if (expectedBytes.length !== actualBytes.length) {
    return false;
  }

  return timingSafeEqual(expectedBytes, actualBytes);
}

export async function createSessionForUser(userId: string): Promise<{ id: string; expiresAt: Date }> {
  const id = randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + getSessionTtlDays() * 24 * 60 * 60 * 1000);

  await prisma.session.create({
    data: {
      id,
      userId,
      expiresAt,
      lastSeenAt: new Date()
    }
  });

  return { id, expiresAt };
}

export async function invalidateSessionsForUser(userId: string): Promise<number> {
  const result = await prisma.session.deleteMany({
    where: {
      userId
    }
  });

  return result.count;
}

export async function setCurrentSessionCookie(sessionId: string, expiresAt: Date): Promise<void> {
  const cookieStore = await getCookieStore();
  cookieStore.set(getSessionCookieName(), signSessionId(sessionId), getSessionCookieOptions(expiresAt));
}

export async function clearCurrentSessionCookie(): Promise<void> {
  const cookieStore = await getCookieStore();
  cookieStore.set(getSessionCookieName(), '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    expires: new Date(0)
  });
}

export async function getCurrentSessionId(): Promise<string | null> {
  const cookieStore = await getCookieStore();
  const rawValue = cookieStore.get(getSessionCookieName())?.value;
  return verifySignedSessionValue(rawValue);
}

export async function getCurrentUser(): Promise<SessionUser | null> {
  const sessionId = await getCurrentSessionId();

  if (!sessionId) {
    return null;
  }

  return loadSessionUser(sessionId);
}

export async function requireCurrentUser(): Promise<SessionUser> {
  const currentUser = await getCurrentUser();

  if (!currentUser) {
    throw new Error('Authentication is required.');
  }

  return currentUser;
}

export function getDefaultDashboardPath(roles: readonly UserRoleName[]): string {
  if (roles.includes('SUPER_ADMIN') || roles.includes('ADMIN')) {
    return '/dashboard/admin';
  }

  if (roles.includes('FINANCE_MANAGER')) {
    return '/dashboard/finance';
  }

  if (roles.includes('REVIEWER')) {
    return '/dashboard/reviewer';
  }

  if (roles.includes('INSTRUCTOR')) {
    return '/dashboard/instructor';
  }

  return '/dashboard/student';
}

export async function requireCurrentUserForLocale(locale: Locale): Promise<SessionUser> {
  const currentUser = await getCurrentUser();

  if (!currentUser) {
    redirect(buildLocalizedPath(normalizeLocale(locale), '/auth/sign-in'));
  }

  return currentUser;
}

export async function requireDashboardUserForLocale(locale: Locale, scope: DashboardScope): Promise<SessionUser> {
  const currentUser = await requireCurrentUserForLocale(locale);

  if (!canAccessDashboard(scope, currentUser.roles)) {
    redirect(buildLocalizedPath(normalizeLocale(locale), getDefaultDashboardPath(currentUser.roles)));
  }

  return currentUser;
}

export async function requireCurrentUserRoles(roles: UserRoleName[]): Promise<SessionUser> {
  const currentUser = await requireCurrentUser();

  if (!roles.some((role) => currentUser.roles.includes(role))) {
    throw new Error('You do not have permission to perform this action.');
  }

  return currentUser;
}

export async function requireCurrentDashboardUser(scope: DashboardScope): Promise<SessionUser> {
  const currentUser = await requireCurrentUser();

  if (!canAccessDashboard(scope, currentUser.roles)) {
    throw new Error('You do not have access to this dashboard.');
  }

  return currentUser;
}

export function hasManagedOwnership(currentUser: SessionUser, ownerUserId: string): boolean {
  return canManageOwnedResource(currentUser.roles, ownerUserId, currentUser.id);
}
