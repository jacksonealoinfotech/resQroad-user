import { Navigate } from 'react-router-dom';

import { LoadingSpinner } from '@/components/feedback/LoadingSpinner';
import { ROUTES } from '@/constants/route.constants';
import { getHomeRoute } from '@/features/auth/lib/access';
import { useAuthStatus, useAuthUser } from '@/stores/auth.store';

/** `/`: send the account to the area that matches its role and approval state. */
export function HomeRedirect() {
  const status = useAuthStatus();
  const user = useAuthUser();

  if (status === 'idle' || status === 'initializing') {
    return <LoadingSpinner fullScreen label="Verifying session..." />;
  }
  if (status !== 'authenticated' || !user) {
    return <Navigate to={ROUTES.LOGIN} replace />;
  }
  return <Navigate to={getHomeRoute(user)} replace />;
}
