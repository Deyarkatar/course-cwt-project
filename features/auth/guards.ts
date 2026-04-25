import type { DashboardScope, SessionUser, UserRoleName } from '@/features/auth/types';
import { canAccessDashboard, canManageOwnedResource, hasRole } from '@/features/auth/permissions';

export function requireUser(user: SessionUser | null | undefined): SessionUser {
  if (!user) {
    throw new Error('Authentication is required.');
  }

  return user;
}

export function requireRoles(user: SessionUser, allowedRoles: UserRoleName[]): SessionUser {
  if (!allowedRoles.some((role) => hasRole(user.roles, role))) {
    throw new Error('You do not have permission to perform this action.');
  }

  return user;
}

export function requireDashboardAccess(scope: DashboardScope, user: SessionUser): SessionUser {
  if (!canAccessDashboard(scope, user.roles)) {
    throw new Error('You do not have access to this dashboard.');
  }

  return user;
}

export function requireOwnershipOrAdmin(user: SessionUser, ownerUserId: string): SessionUser {
  if (!canManageOwnedResource(user.roles, ownerUserId, user.id)) {
    throw new Error('You do not have permission to manage this resource.');
  }

  return user;
}
