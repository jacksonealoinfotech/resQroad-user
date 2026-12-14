import type { ReactNode } from 'react';
import { Navigate, Outlet } from 'react-router-dom';

import { LoadingSpinner } from '@/components/feedback/LoadingSpinner';
import { getHomeRoute } from '@/features/auth/lib/access';
import { useAuthStatus, useAuthUser } from '@/stores/auth.store';

export interface PublicOnlyRouteProps {
  children?: ReactNode;
}

/** Sign-in and registration screens: signed-in accounts are sent to their own area. */
export function PublicOnlyRoute({ children }: PublicOnlyRouteProps) {
  const status = useAuthStatus();
  const user = useAuthUser();

  if (status === 'idle' || status === 'initializing') {
    return <LoadingSpinner fullScreen label="Loading..." />;
  }

  if (status === 'authenticated' && user) {
    return <Navigate to={getHomeRoute(user)} replace />;
  }

  return children ? <>{children}</> : <Outlet />;
}
