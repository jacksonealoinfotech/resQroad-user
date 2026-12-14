import { Suspense } from 'react';
import { createBrowserRouter, Navigate, type RouteObject, RouterProvider } from 'react-router-dom';

import { HomeRedirect } from '@/app/router/HomeRedirect';
import { ProtectedRoute } from '@/app/router/ProtectedRoute';
import { PublicOnlyRoute } from '@/app/router/PublicOnlyRoute';
import {
  LazyApplicationStatusPage,
  LazyCameraManagementPage,
  LazyDashboardHomePage,
  LazyDetectionHistoryPage,
  LazyDetectionResultsPage,
  LazyForbiddenPage,
  LazyLoginPage,
  LazyMyProfilePage,
  LazyNotFoundPage,
  LazyRegisterPage,
  LazyResponderRegisterPage,
  LazyUploadVideoPage,
} from '@/app/router/routes';
import { ErrorBoundary } from '@/components/feedback/ErrorBoundary';
import { LoadingSpinner } from '@/components/feedback/LoadingSpinner';
import { USER_ROLES } from '@/constants/app.constants';
import { ROUTES } from '@/constants/route.constants';
import { useLogout } from '@/features/auth/hooks/useAuth';
import { AuthLayout, DashboardLayout, MinimalLayout } from '@/layouts';

function withRouteBoundary(element: React.ReactNode) {
  return (
    <ErrorBoundary>
      <Suspense fallback={<LoadingSpinner fullScreen label="Loading view..." />}>
        {element}
      </Suspense>
    </ErrorBoundary>
  );
}

function DashboardShell() {
  const logout = useLogout();
  return <DashboardLayout onLogout={logout} />;
}

/**
 * Public app routes for USER and EMERGENCY_RESPONDER accounts. ADMIN accounts are refused at
 * sign-in by the backend portal check; these guards only keep the UI consistent with it.
 */
const appRoutes: RouteObject[] = [
  {
    path: ROUTES.HOME,
    element: <HomeRedirect />,
  },
  {
    element: <PublicOnlyRoute />,
    children: [
      {
        element: <AuthLayout />,
        children: [
          {
            path: ROUTES.LOGIN,
            element: withRouteBoundary(<LazyLoginPage />),
          },
          {
            path: ROUTES.REGISTER,
            element: withRouteBoundary(<LazyRegisterPage />),
          },
          {
            path: ROUTES.RESPONDER_REGISTER,
            element: withRouteBoundary(<LazyResponderRegisterPage />),
          },
        ],
      },
    ],
  },
  {
    // Responders whose application is pending or rejected land here instead of their dashboard.
    element: (
      <ProtectedRoute allowedRoles={[USER_ROLES.EMERGENCY_RESPONDER]} requireAccess={false} />
    ),
    children: [
      {
        element: <AuthLayout />,
        children: [
          {
            path: ROUTES.APPLICATION_STATUS,
            element: withRouteBoundary(<LazyApplicationStatusPage />),
          },
        ],
      },
    ],
  },
  {
    element: <ProtectedRoute allowedRoles={[USER_ROLES.USER]} />,
    children: [
      {
        element: <DashboardShell />,
        children: [
          {
            path: ROUTES.USER_HOME,
            element: withRouteBoundary(<LazyDashboardHomePage />),
          },
          {
            path: ROUTES.UPLOAD_VIDEO,
            element: withRouteBoundary(<LazyUploadVideoPage />),
          },
          {
            path: ROUTES.CAMERA_MANAGEMENT,
            element: withRouteBoundary(<LazyCameraManagementPage />),
          },
          {
            path: ROUTES.DETECTION_RESULTS,
            element: withRouteBoundary(<LazyDetectionResultsPage />),
          },
          {
            path: ROUTES.DETECTION_HISTORY,
            element: withRouteBoundary(<LazyDetectionHistoryPage />),
          },
          {
            path: ROUTES.MY_PROFILE,
            element: withRouteBoundary(<LazyMyProfilePage />),
          },
        ],
      },
    ],
  },
  {
    element: <ProtectedRoute allowedRoles={[USER_ROLES.EMERGENCY_RESPONDER]} />,
    children: [
      {
        element: <DashboardShell />,
        children: [
          {
            path: ROUTES.RESPONDER_HOME,
            element: withRouteBoundary(<LazyDashboardHomePage />),
          },
          {
            path: ROUTES.UPLOAD_VIDEO,
            element: withRouteBoundary(<LazyUploadVideoPage />),
          },
          {
            path: ROUTES.CAMERA_MANAGEMENT,
            element: withRouteBoundary(<LazyCameraManagementPage />),
          },
          {
            path: ROUTES.DETECTION_RESULTS,
            element: withRouteBoundary(<LazyDetectionResultsPage />),
          },
          {
            path: ROUTES.DETECTION_HISTORY,
            element: withRouteBoundary(<LazyDetectionHistoryPage />),
          },
          {
            path: ROUTES.MY_PROFILE,
            element: withRouteBoundary(<LazyMyProfilePage />),
          },
        ],
      },
    ],
  },
  {
    element: <MinimalLayout />,
    children: [
      {
        path: ROUTES.FORBIDDEN,
        element: withRouteBoundary(<LazyForbiddenPage />),
      },
      {
        path: ROUTES.NOT_FOUND,
        element: withRouteBoundary(<LazyNotFoundPage />),
      },
    ],
  },
  {
    path: '*',
    element: <Navigate to={ROUTES.NOT_FOUND} replace />,
  },
];

const router = createBrowserRouter(appRoutes);

export function AppRouter() {
  return <RouterProvider router={router} />;
}
