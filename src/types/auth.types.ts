import type {
  AccountStatus,
  ApprovalStatus,
  Permission,
  UserRole,
} from '@/constants/app.constants';

/** Authenticated account as returned by the backend (`/auth/login`, `/auth/refresh`, `/auth/me`). */
export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  phone?: string;
  avatarUrl?: string;
  role: UserRole;
  accountStatus: AccountStatus;
  approvalStatus: ApprovalStatus;
  organizationName?: string | null;
  designation?: string | null;
  address?: string | null;
  isEmailVerified?: boolean;
  lastLoginAt?: string | null;
  createdAt?: string;
  updatedAt?: string;
  /** Server decision: may this account use its role's protected features right now? */
  accessGranted: boolean;
  permissions: Permission[];
}

/** Public profile returned by registration endpoints (no authorization state). */
export type RegisteredAccount = Omit<AuthUser, 'accessGranted' | 'permissions'>;

/**
 * Access token kept in memory only. The refresh token is never visible to JavaScript: the backend
 * stores it in an HttpOnly cookie.
 */
export interface TokenPair {
  accessToken: string;
  tokenType?: string;
  expiresIn?: number;
  /** Expiry as Unix epoch milliseconds (computed client-side from expiresIn). */
  expiresAt?: number;
}

export interface AuthSession {
  user: AuthUser;
  tokens?: TokenPair;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterPayload {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
}

export interface ResponderRegisterPayload extends RegisterPayload {
  organizationName: string;
  designation: string;
  address?: string;
}

export interface ForgotPasswordPayload {
  email: string;
}

export interface ResetPasswordPayload {
  token: string;
  password: string;
}

export interface ProfileUpdatePayload {
  fullName: string;
  phone: string;
  organizationName?: string;
  designation?: string;
  address?: string;
}
