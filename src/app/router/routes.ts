import { lazy } from 'react';

export const LazyDashboardHomePage = lazy(() =>
  import('@/features/dashboard/pages/DashboardHomePage').then((m) => ({
    default: m.DashboardHomePage,
  })),
);

export const LazyUploadVideoPage = lazy(() =>
  import('@/features/dashboard/pages/UploadVideoPage').then((m) => ({
    default: m.UploadVideoPage,
  })),
);

export const LazyCameraManagementPage = lazy(() =>
  import('@/features/dashboard/pages/CameraManagementPage').then((m) => ({
    default: m.CameraManagementPage,
  })),
);

export const LazyDetectionResultsPage = lazy(() =>
  import('@/features/dashboard/pages/DetectionResultsPage').then((m) => ({
    default: m.DetectionResultsPage,
  })),
);

export const LazyDetectionHistoryPage = lazy(() =>
  import('@/features/dashboard/pages/DetectionHistoryPage').then((m) => ({
    default: m.DetectionHistoryPage,
  })),
);

export const LazyMyProfilePage = lazy(() =>
  import('@/features/dashboard/pages/MyProfilePage').then((m) => ({
    default: m.MyProfilePage,
  })),
);

export const LazyLoginPage = lazy(() =>
  import('@/features/auth/pages/LoginPage').then((m) => ({ default: m.LoginPage })),
);

export const LazyRegisterPage = lazy(() =>
  import('@/features/auth/pages/RegisterPage').then((m) => ({ default: m.RegisterPage })),
);

export const LazyResponderRegisterPage = lazy(() =>
  import('@/features/auth/pages/ResponderRegisterPage').then((m) => ({
    default: m.ResponderRegisterPage,
  })),
);

export const LazyApplicationStatusPage = lazy(() =>
  import('@/features/auth/pages/ApplicationStatusPage').then((m) => ({
    default: m.ApplicationStatusPage,
  })),
);

export const LazyForbiddenPage = lazy(() =>
  import('@/app/pages/ForbiddenPage').then((m) => ({ default: m.ForbiddenPage })),
);

export const LazyNotFoundPage = lazy(() =>
  import('@/app/pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })),
);
