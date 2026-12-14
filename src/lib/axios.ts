import {
  type AxiosError,
  type AxiosInstance,
  create as createAxiosInstance,
  type InternalAxiosRequestConfig,
} from 'axios';

import { appConfig } from '@/config/app.config';
import { API_ENDPOINTS, HTTP_STATUS, PORTAL_HEADER } from '@/constants/api.constants';
import { tokenService } from '@/services/token.service';
import type { ApiResponse, AuthSession } from '@/types';
import { normalizeApiError } from '@/utils/error.utils';

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  hasRetried?: boolean;
}

type SessionExpiredCallback = () => void;

let onSessionExpiredCallback: SessionExpiredCallback | null = null;

export function registerSessionExpiredHandler(callback: SessionExpiredCallback): () => void {
  onSessionExpiredCallback = callback;
  return () => {
    if (onSessionExpiredCallback === callback) {
      onSessionExpiredCallback = null;
    }
  };
}

interface RefreshQueueItem {
  resolve: (token: string | null) => void;
  reject: (error: unknown) => void;
}

/** Converts the backend's relative `expiresIn` (seconds) into an absolute in-memory expiry. */
export function withTokenExpiry(session: AuthSession): AuthSession {
  const { tokens } = session;
  if (!tokens?.expiresIn) {
    return session;
  }
  // Expire slightly early so a request never races the server-side expiry.
  const expiresAt = Date.now() + Math.max(tokens.expiresIn - 30, 0) * 1000;
  return { ...session, tokens: { ...tokens, expiresAt } };
}

let isRefreshing = false;
let failedRequestQueue: RefreshQueueItem[] = [];

function processRefreshQueue(error: unknown, token: string | null = null): void {
  for (const item of failedRequestQueue) {
    if (error) {
      item.reject(error);
    } else {
      item.resolve(token);
    }
  }
  failedRequestQueue = [];
}

/**
 * Shared request defaults. `withCredentials` is always on because the SafeRoad refresh token lives
 * in an HttpOnly cookie that must reach `/auth/refresh` and `/auth/logout`. The portal header
 * identifies this app to the backend (selecting its own session cookie) and, being a custom
 * header, also defends the cookie endpoints against cross-site request forgery.
 */
const baseRequestConfig = {
  baseURL: appConfig.api.baseUrl,
  timeout: appConfig.api.timeoutMs,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    [PORTAL_HEADER]: appConfig.portal.id,
  },
};

/**
 * Isolated refresh client without interceptors to prevent infinite 401 loops.
 */
const refreshClient = createAxiosInstance(baseRequestConfig);

type SessionRefreshedCallback = (session: AuthSession) => void;
let onSessionRefreshedCallback: SessionRefreshedCallback | null = null;

/** Lets the auth store pick up the latest user profile whenever the session is rotated. */
export function registerSessionRefreshedHandler(callback: SessionRefreshedCallback): () => void {
  onSessionRefreshedCallback = callback;
  return () => {
    if (onSessionRefreshedCallback === callback) {
      onSessionRefreshedCallback = null;
    }
  };
}

/**
 * Exchanges the HttpOnly refresh cookie for a new access token (rotating the cookie).
 * Exported for session restoration on page load; interceptors use it on 401 responses.
 */
export async function refreshSession(): Promise<AuthSession> {
  try {
    const response = await refreshClient.post<ApiResponse<AuthSession>>(API_ENDPOINTS.AUTH.REFRESH);
    const session = withTokenExpiry(response.data.data);
    tokenService.setTokens(session.tokens);
    onSessionRefreshedCallback?.(session);
    return session;
  } catch (error: unknown) {
    throw normalizeApiError(error);
  }
}

let inFlightRefresh: Promise<AuthSession> | null = null;

/** Single-flight wrapper: concurrent callers share one refresh request (one cookie rotation). */
export function refreshSessionOnce(): Promise<AuthSession> {
  inFlightRefresh ??= refreshSession().finally(() => {
    inFlightRefresh = null;
  });
  return inFlightRefresh;
}

async function refreshAuthToken(): Promise<string | null> {
  const session = await refreshSessionOnce();
  return session.tokens?.accessToken ?? null;
}

function isAuthEndpoint(url?: string): boolean {
  if (!url) {
    return false;
  }
  return (
    url.includes(API_ENDPOINTS.AUTH.LOGIN) ||
    url.includes(API_ENDPOINTS.AUTH.REFRESH) ||
    url.includes(API_ENDPOINTS.AUTH.LOGOUT)
  );
}

export const apiClient: AxiosInstance = createAxiosInstance(baseRequestConfig);

apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = tokenService.getAccessToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error: unknown) => {
    throw normalizeApiError(error);
  },
);

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as RetryableRequestConfig | undefined;
    const status = error.response?.status;

    if (
      status === HTTP_STATUS.UNAUTHORIZED &&
      originalRequest &&
      !originalRequest.hasRetried &&
      !isAuthEndpoint(originalRequest.url)
    ) {
      if (isRefreshing) {
        try {
          const newToken = await new Promise<string | null>((resolve, reject) => {
            failedRequestQueue.push({ resolve, reject });
          });
          if (newToken) {
            originalRequest.headers.Authorization = `Bearer ${newToken}`;
          }
          return await apiClient(originalRequest);
        } catch (queueError: unknown) {
          throw normalizeApiError(queueError);
        }
      }

      originalRequest.hasRetried = true;
      isRefreshing = true;

      try {
        const newToken = await refreshAuthToken();
        processRefreshQueue(null, newToken);
        if (newToken) {
          originalRequest.headers.Authorization = `Bearer ${newToken}`;
        }
        return await apiClient(originalRequest);
      } catch (refreshError) {
        processRefreshQueue(refreshError, null);
        tokenService.clearTokens();
        onSessionExpiredCallback?.();
        throw normalizeApiError(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    throw normalizeApiError(error);
  },
);
