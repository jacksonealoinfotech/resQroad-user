import { appConfig } from '@/config/app.config';
import { API_ENDPOINTS, API_ERROR_CODES, HTTP_STATUS } from '@/constants/api.constants';
import { isPortalRole } from '@/features/auth/lib/access';
import { apiClient, refreshSessionOnce, withTokenExpiry } from '@/lib/axios';
import type {
  ApiResponse,
  AuthSession,
  AuthUser,
  ForgotPasswordPayload,
  LoginCredentials,
  ProfileUpdatePayload,
  RegisteredAccount,
  RegisterPayload,
  ResetPasswordPayload,
  ResponderRegisterPayload,
} from '@/types';
import { createApiError, isApiError } from '@/utils/error.utils';

/**
 * Defence in depth: the backend already refuses to open a session for a role that does not belong
 * to this portal, but the UI never accepts a foreign-role session either.
 */
function assertPortalRole(user: AuthUser): void {
  if (!isPortalRole(user.role)) {
    throw createApiError({
      message: appConfig.portal.wrongPortalMessage,
      status: HTTP_STATUS.FORBIDDEN,
      code: API_ERROR_CODES.PORTAL_ACCESS_DENIED,
    });
  }
}

function isUnauthenticated(error: unknown): boolean {
  return isApiError(error) && error.status === HTTP_STATUS.UNAUTHORIZED;
}

export interface RegistrationResult {
  account: RegisteredAccount;
  message: string;
}

/**
 * SafeRoad authentication API. The refresh token is handled by the browser as an HttpOnly cookie
 * and is never visible here; the access token is kept in memory only.
 */
export const authApi = {
  async login(credentials: LoginCredentials): Promise<AuthSession> {
    const response = await apiClient.post<ApiResponse<AuthSession>>(API_ENDPOINTS.AUTH.LOGIN, {
      email: credentials.email,
      password: credentials.password,
    });
    const session = withTokenExpiry(response.data.data);
    assertPortalRole(session.user);
    return session;
  },

  /** Public USER registration. The backend assigns the role; none is sent. */
  async register(payload: RegisterPayload): Promise<RegistrationResult> {
    const response = await apiClient.post<ApiResponse<RegisteredAccount>>(
      API_ENDPOINTS.AUTH.REGISTER,
      payload,
    );
    return { account: response.data.data, message: response.data.message ?? '' };
  },

  /** Emergency responder application. Creates a PENDING account awaiting admin approval. */
  async registerResponder(payload: ResponderRegisterPayload): Promise<RegistrationResult> {
    const response = await apiClient.post<ApiResponse<RegisteredAccount>>(
      API_ENDPOINTS.AUTH.RESPONDER_REGISTER,
      { ...payload, address: payload.address?.trim() ? payload.address : undefined },
    );
    return { account: response.data.data, message: response.data.message ?? '' };
  },

  /**
   * Restores the session after a page load using the refresh cookie.
   * Resolves to `null` when there is no valid session (the normal signed-out case).
   */
  async restoreSession(): Promise<AuthSession | null> {
    try {
      const session = await refreshSessionOnce();
      assertPortalRole(session.user);
      return session;
    } catch (error: unknown) {
      if (isUnauthenticated(error)) {
        return null;
      }
      throw error;
    }
  },

  /** Validates the current access token and returns the latest account state. */
  async getCurrentUser(): Promise<AuthUser> {
    const response = await apiClient.get<ApiResponse<AuthUser>>(API_ENDPOINTS.AUTH.ME);
    return response.data.data;
  },

  async updateProfile(payload: ProfileUpdatePayload): Promise<AuthUser> {
    const response = await apiClient.patch<ApiResponse<AuthUser>>(
      API_ENDPOINTS.USERS.ME,
      payload,
    );
    return response.data.data;
  },

  async logout(): Promise<void> {
    await apiClient.post(API_ENDPOINTS.AUTH.LOGOUT);
  },

  // Password recovery pages exist but are not routed: the backend has no reset endpoints yet.
  async forgotPassword(payload: ForgotPasswordPayload): Promise<void> {
    await apiClient.post(API_ENDPOINTS.AUTH.FORGOT_PASSWORD, payload);
  },

  async resetPassword(payload: ResetPasswordPayload): Promise<void> {
    await apiClient.post(API_ENDPOINTS.AUTH.RESET_PASSWORD, payload);
  },
};
