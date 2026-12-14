import { PORTAL } from '@/config/portal.config';
import { ACCOUNT_STATUS, APPROVAL_STATUS, type UserRole } from '@/constants/app.constants';
import { ROUTES } from '@/constants/route.constants';
import type { AuthUser } from '@/types';

/**
 * Where a signed-in account stands, derived from the backend's own decision (`accessGranted`).
 * The frontend never re-implements the authorization rules; it only chooses which screen to show.
 */
export type AccessState = 'granted' | 'pending' | 'rejected' | 'blocked';

export function getAccessState(user: AuthUser): AccessState {
  if (user.accessGranted) {
    return 'granted';
  }
  if (user.accountStatus !== ACCOUNT_STATUS.ACTIVE) {
    return 'blocked';
  }
  if (user.approvalStatus === APPROVAL_STATUS.REJECTED) {
    return 'rejected';
  }
  if (user.approvalStatus === APPROVAL_STATUS.PENDING) {
    return 'pending';
  }
  return 'blocked';
}

const ROLE_HOME: Record<UserRole, string> = {
  ADMIN: ROUTES.ADMIN_HOME,
  USER: ROUTES.USER_HOME,
  EMERGENCY_RESPONDER: ROUTES.RESPONDER_HOME,
};

/** The landing route for an account, based on role and approval state. */
export function getHomeRoute(user: AuthUser): string {
  if (!PORTAL.allowedRoles.includes(user.role)) {
    return ROUTES.FORBIDDEN;
  }
  const state = getAccessState(user);
  if (state === 'pending' || state === 'rejected') {
    return ROUTES.APPLICATION_STATUS;
  }
  if (state === 'blocked') {
    return ROUTES.FORBIDDEN;
  }
  return ROLE_HOME[user.role];
}

export function isPortalRole(role: UserRole): boolean {
  return PORTAL.allowedRoles.includes(role);
}
