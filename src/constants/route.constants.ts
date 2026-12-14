export const ROUTES = {
  /** Redirects to the signed-in user's role area (or to login). */
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  RESPONDER_REGISTER: '/register/responder',
  FORGOT_PASSWORD: '/forgot-password',
  RESET_PASSWORD: '/reset-password',
  /** Pending / rejected responder application status. */
  APPLICATION_STATUS: '/application-status',
  ADMIN_HOME: '/admin',
  USER_HOME: '/app',
  RESPONDER_HOME: '/responder',
  UPLOAD_VIDEO: '/upload-video',
  CAMERA_MANAGEMENT: '/camera-management',
  DETECTION_RESULTS: '/detection-results',
  DETECTION_HISTORY: '/detection-history',
  MY_PROFILE: '/profile',
  FORBIDDEN: '/403',
  NOT_FOUND: '/404',
} as const;

export type AppRoutePath = (typeof ROUTES)[keyof typeof ROUTES];
