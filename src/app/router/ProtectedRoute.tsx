import type { ReactNode } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';

import { LoadingSpinner } from '@/components/feedback/LoadingSpinner';
import type { Permission, UserRole } from '@/constants/app.constants';
import { ROUTES } from '@/constants/route.constants';
import { getAccessState, isPortalRole } from '@/features/auth/lib/access';
import {
  hasRequiredPermissions,
  hasRequiredRole,
  useAuthStatus,
  useAuthUser,
} from '@/stores/auth.store';

export interface ProtectedRouteProps {
  allowedRoles?: UserRole[];
  requiredPermissions?: Permission[];
  /**
   * When true (default) the account must be allowed to use protected features: pending or
   * rejected responders are sent to the application-status page. Set false for routes that
   * unapproved accounts may see (the status page itself).
   */
  requireAccess?: boolean;
  children?: ReactNode;
}

/**
 * UI guard only. The backend enforces the same rules on every API call; this component just keeps
 * the interface consistent with what the server will allow.
 */
export function ProtectedRoute({
  allowedRoles,
  requiredPermissions,
  requireAccess = true,
  children,
}: ProtectedRouteProps) {
  const location = useLocation();
  const status = useAuthStatus();
  const user = useAuthUser();

  if (status === 'idle' || status === 'initializing') {
    return <LoadingSpinner fullScreen label="Verifying session..." />;
  }

  if (status !== 'authenticated' || !user) {
    return <Navigate to={ROUTES.LOGIN} state={{ from: location }} replace />;
  }

  if (!isPortalRole(user.role)) {
    return <Navigate to={ROUTES.FORBIDDEN} replace />;
  }

  if (requireAccess) {
    const access = getAccessState(user);
    if (access === 'pending' || access === 'rejected') {
      return <Navigate to={ROUTES.APPLICATION_STATUS} replace />;
    }
    if (access === 'blocked') {
      return <Navigate to={ROUTES.FORBIDDEN} replace />;
    }
  }

  const authorized =
    hasRequiredRole(user, allowedRoles) && hasRequiredPermissions(user, requiredPermissions);

  if (!authorized) {
    return <Navigate to={ROUTES.FORBIDDEN} replace />;
  }

  return children ? <>{children}</> : <Outlet />;
}
