import { PORTAL } from '@/config/portal.config';

/**
 * localStorage keys are namespaced per app so the admin and user apps never share UI
 * preferences. Authentication state is never stored in localStorage.
 */
export const APP_STORAGE_KEYS = {
  THEME: `saferoad_${PORTAL.id}_theme`,
  SIDEBAR_COLLAPSED: `saferoad_${PORTAL.id}_sidebar_collapsed`,
} as const;

export const PAGINATION_DEFAULTS = {
  PAGE: 1,
  PAGE_SIZE: 10,
  PAGE_SIZE_OPTIONS: [10, 20, 50] as const,
} as const;

/** SafeRoad roles. Values match the backend `UserRole` enum exactly. */
export const USER_ROLES = {
  ADMIN: 'ADMIN',
  USER: 'USER',
  EMERGENCY_RESPONDER: 'EMERGENCY_RESPONDER',
} as const;

export type UserRole = (typeof USER_ROLES)[keyof typeof USER_ROLES];

export const ROLE_LABELS: Record<UserRole, string> = {
  ADMIN: 'Administrator',
  USER: 'User',
  EMERGENCY_RESPONDER: 'Emergency responder',
};

export const ACCOUNT_STATUS = {
  ACTIVE: 'ACTIVE',
  INACTIVE: 'INACTIVE',
  SUSPENDED: 'SUSPENDED',
} as const;

export type AccountStatus = (typeof ACCOUNT_STATUS)[keyof typeof ACCOUNT_STATUS];

export const APPROVAL_STATUS = {
  NOT_REQUIRED: 'NOT_REQUIRED',
  PENDING: 'PENDING',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED',
} as const;

export type ApprovalStatus = (typeof APPROVAL_STATUS)[keyof typeof APPROVAL_STATUS];

/**
 * Permission strings returned by the backend (`/auth/me`) for UI gating only.
 * The backend enforces access on every request; these never grant anything by themselves.
 */
export const PERMISSIONS = {
  DASHBOARD_VIEW: 'dashboard:view',
  PROFILE_MANAGE: 'profile:manage',
  APPLICATION_VIEW: 'application:view',
  RESPONDERS_REVIEW: 'responders:review',
} as const;

export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];
