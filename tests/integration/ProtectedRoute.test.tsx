import { screen } from '@testing-library/react';
import { Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';

import { ProtectedRoute } from '@/app/router/ProtectedRoute';
import { PERMISSIONS, USER_ROLES } from '@/constants/app.constants';
import { ROUTES } from '@/constants/route.constants';
import { getHomeRoute } from '@/features/auth/lib/access';
import { useAuthStore } from '@/stores/auth.store';
import type { AuthUser } from '@/types';

import { FOREIGN_ROLE, mockUser, PORTAL_ROLE } from '../mocks/handlers';
import { renderWithProviders } from '../utils/render';

const AREA = '/area';

function renderRoutes(initialRoute: string, allowedRoles = [PORTAL_ROLE]) {
  return renderWithProviders(
    <Routes>
      <Route path={ROUTES.LOGIN} element={<div>Login Screen</div>} />
      <Route path={ROUTES.FORBIDDEN} element={<div>Forbidden Screen</div>} />
      <Route path={ROUTES.APPLICATION_STATUS} element={<div>Application Status</div>} />
      <Route
        path={AREA}
        element={
          <ProtectedRoute
            allowedRoles={allowedRoles}
            requiredPermissions={[PERMISSIONS.DASHBOARD_VIEW]}
          >
            <div>Protected Area</div>
          </ProtectedRoute>
        }
      />
    </Routes>,
    { initialEntries: [initialRoute] },
  );
}

function signIn(user: AuthUser) {
  useAuthStore.getState().setSession({ user });
}

describe('ProtectedRoute behavior', () => {
  beforeEach(() => {
    useAuthStore.getState().clearSession();
  });

  it('redirects unauthenticated users to login', () => {
    renderRoutes(AREA);
    expect(screen.getByText('Login Screen')).toBeInTheDocument();
  });

  it('renders protected content for authorized accounts', () => {
    signIn(mockUser(PORTAL_ROLE));
    renderRoutes(AREA);
    expect(screen.getByText('Protected Area')).toBeInTheDocument();
  });

  it('sends accounts of the other app to 403', () => {
    signIn(mockUser(FOREIGN_ROLE));
    renderRoutes(AREA, [FOREIGN_ROLE]);
    expect(screen.getByText('Forbidden Screen')).toBeInTheDocument();
  });

  it('sends suspended accounts to 403', () => {
    signIn({ ...mockUser(PORTAL_ROLE), accountStatus: 'SUSPENDED', accessGranted: false });
    renderRoutes(AREA);
    expect(screen.getByText('Forbidden Screen')).toBeInTheDocument();
  });

  it('sends pending or rejected responders to the application status page', () => {
    for (const approval of ['PENDING', 'REJECTED'] as const) {
      const responder = mockUser(USER_ROLES.EMERGENCY_RESPONDER, 'r@x.io', approval);
      signIn(responder);
      const { unmount } = renderRoutes(AREA, [USER_ROLES.EMERGENCY_RESPONDER]);
      // Only meaningful in the user app; in the admin app responders are foreign (403).
      const expected = PORTAL_ROLE === USER_ROLES.ADMIN ? 'Forbidden Screen' : 'Application Status';
      expect(screen.getByText(expected)).toBeInTheDocument();
      unmount();
    }
  });
});

describe('getHomeRoute', () => {
  it('maps each role and approval state to its area', () => {
    const expected: [AuthUser, string][] = [
      [mockUser(USER_ROLES.ADMIN), ROUTES.ADMIN_HOME],
      [mockUser(USER_ROLES.USER), ROUTES.USER_HOME],
      [mockUser(USER_ROLES.EMERGENCY_RESPONDER), ROUTES.RESPONDER_HOME],
      [mockUser(USER_ROLES.EMERGENCY_RESPONDER, 'p@x.io', 'PENDING'), ROUTES.APPLICATION_STATUS],
      [mockUser(USER_ROLES.EMERGENCY_RESPONDER, 'r@x.io', 'REJECTED'), ROUTES.APPLICATION_STATUS],
    ];
    for (const [user, route] of expected) {
      const allowed =
        PORTAL_ROLE === USER_ROLES.ADMIN
          ? user.role === USER_ROLES.ADMIN
          : user.role !== USER_ROLES.ADMIN;
      expect(getHomeRoute(user)).toBe(allowed ? route : ROUTES.FORBIDDEN);
    }
  });
});
