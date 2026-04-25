import type { DashboardScope, UserRoleName } from '@/features/auth/types';

const roleAccess: Record<DashboardScope, readonly UserRoleName[]> = {
  student: ['STUDENT', 'INSTRUCTOR', 'REVIEWER', 'ADMIN', 'SUPER_ADMIN', 'FINANCE_MANAGER'],
  instructor: ['INSTRUCTOR', 'ADMIN', 'SUPER_ADMIN'],
  reviewer: ['REVIEWER', 'ADMIN', 'SUPER_ADMIN'],
  admin: ['ADMIN', 'SUPER_ADMIN'],
  finance: ['FINANCE_MANAGER', 'ADMIN', 'SUPER_ADMIN']
};

export function hasRole(roles: readonly UserRoleName[], role: UserRoleName): boolean {
  return roles.includes(role);
}

export function canAccessDashboard(scope: DashboardScope, roles: readonly UserRoleName[]): boolean {
  return roles.some((role) => roleAccess[scope].includes(role));
}

export function canApproveCourseRevision(roles: readonly UserRoleName[]): boolean {
  return roles.some((role) => role === 'REVIEWER' || role === 'ADMIN' || role === 'SUPER_ADMIN');
}

export function canPublishCourseRevision(roles: readonly UserRoleName[]): boolean {
  return roles.some((role) => role === 'ADMIN' || role === 'SUPER_ADMIN');
}

export function canEditCourseDraft(roles: readonly UserRoleName[], ownerUserId: string, currentUserId: string): boolean {
  return currentUserId === ownerUserId || roles.some((role) => role === 'ADMIN' || role === 'SUPER_ADMIN');
}

export function canManageOwnedResource(
  roles: readonly UserRoleName[],
  ownerUserId: string,
  currentUserId: string
): boolean {
  return currentUserId === ownerUserId || roles.some((role) => role === 'ADMIN' || role === 'SUPER_ADMIN');
}

export function canReleasePayout(roles: readonly UserRoleName[]): boolean {
  return roles.some((role) => role === 'FINANCE_MANAGER' || role === 'SUPER_ADMIN');
}

export function canOperateFinanceActions(roles: readonly UserRoleName[]): boolean {
  return roles.some((role) => role === 'FINANCE_MANAGER' || role === 'SUPER_ADMIN');
}
