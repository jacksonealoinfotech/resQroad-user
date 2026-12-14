export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    LOGOUT: '/auth/logout',
    REFRESH: '/auth/refresh',
    ME: '/auth/me',
    REGISTER: '/auth/register',
    RESPONDER_REGISTER: '/auth/responder/register',
    FORGOT_PASSWORD: '/auth/forgot-password',
    RESET_PASSWORD: '/auth/reset-password',
  },
  USERS: {
    ME: '/users/me',
  },
  VIDEOS: {
    UPLOAD: '/videos/upload',
    MY_VIDEOS: '/videos/my-videos',
    BY_ID: (videoId: string) => `/videos/${encodeURIComponent(videoId)}`,
    DETECT: (videoId: string) => `/videos/${encodeURIComponent(videoId)}/detect`,
    RESULTS: (videoId: string) => `/videos/${encodeURIComponent(videoId)}/results`,
  },
  REALTIME: {
    USER: '/ws/user',
  },
  DETECTIONS: {
    ONGOING: '/detections/ongoing',
    LIST: '/detections',
    DASHBOARD: '/detections/dashboard',
    MAP: '/detections/map',
  },
} as const;

/**
 * Identifies the calling SafeRoad app ("admin" | "user") to the backend auth endpoints. It selects
 * this app's refresh cookie and, being a custom header, also defends the cookie endpoints against
 * cross-site request forgery.
 */
export const PORTAL_HEADER = 'X-SafeRoad-Client';

export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  UNPROCESSABLE_ENTITY: 422,
  TOO_MANY_REQUESTS: 429,
  INTERNAL_SERVER_ERROR: 500,
} as const;

/** Stable backend error codes the UI branches on. */
export const API_ERROR_CODES = {
  ACCOUNT_NOT_ACTIVE: 'ACCOUNT_NOT_ACTIVE',
  APPROVAL_PENDING: 'APPROVAL_PENDING',
  APPROVAL_REJECTED: 'APPROVAL_REJECTED',
  EMAIL_ALREADY_REGISTERED: 'EMAIL_ALREADY_REGISTERED',
  PORTAL_ACCESS_DENIED: 'PORTAL_ACCESS_DENIED',
} as const;
