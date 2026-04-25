import type { Locale } from '@/lib/localization/locales';

export type UserRoleName =
  | 'STUDENT'
  | 'INSTRUCTOR'
  | 'REVIEWER'
  | 'ADMIN'
  | 'SUPER_ADMIN'
  | 'FINANCE_MANAGER';

export type DashboardScope = 'student' | 'instructor' | 'reviewer' | 'admin' | 'finance';

export interface SessionUser {
  id: string;
  email: string;
  fullName: string;
  locale: Locale;
  roles: UserRoleName[];
}

export interface AuthContext {
  user: SessionUser;
}

export interface RoleAssignmentSummary {
  userId: string;
  role: UserRoleName;
  assignedByUserId?: string | null;
  assignedAt: Date;
}
