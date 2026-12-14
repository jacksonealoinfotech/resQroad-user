import { http, HttpResponse } from 'msw';

import { appConfig } from '@/config/app.config';
import { API_ENDPOINTS, HTTP_STATUS, PORTAL_HEADER } from '@/constants/api.constants';
import {
  type ApprovalStatus,
  type Permission,
  PERMISSIONS,
  USER_ROLES,
  type UserRole,
} from '@/constants/app.constants';
import type { AuthSession, AuthUser } from '@/types';

/**
 * Mirrors the SafeRoad backend auth contract (camelCase, `{ data }` / `{ error }` envelopes,
 * portal header, 403 PORTAL_ACCESS_DENIED for roles that belong to the other app).
 * These mocks are for UI tests only; the backend itself is tested against a real MongoDB.
 */

const baseUrl = appConfig.api.baseUrl;

/** Credentials accepted by the mocked backend. Test-only values. */
export const MOCK_PASSWORD = 'Correct-Password-1!';
/** Logging in with this email returns an account whose role belongs to the other app. */
export const FOREIGN_ROLE_EMAIL = 'someone-else@saferoad.example';
/** Registering with this email returns 409 EMAIL_ALREADY_REGISTERED. */
export const TAKEN_EMAIL = 'taken@saferoad.example';

export const PORTAL_ROLE: UserRole = appConfig.portal.allowedRoles[0] ?? USER_ROLES.USER;
export const FOREIGN_ROLE: UserRole =
  appConfig.portal.id === 'admin' ? USER_ROLES.USER : USER_ROLES.ADMIN;

export function mockUser(
  role: UserRole = PORTAL_ROLE,
  email = 'me@saferoad.example',
  approvalStatus: ApprovalStatus = role === USER_ROLES.EMERGENCY_RESPONDER
    ? 'APPROVED'
    : 'NOT_REQUIRED',
): AuthUser {
  const granted = role !== USER_ROLES.EMERGENCY_RESPONDER || approvalStatus === 'APPROVED';
  const permissions: Permission[] = granted
    ? [PERMISSIONS.DASHBOARD_VIEW, PERMISSIONS.PROFILE_MANAGE]
    : [PERMISSIONS.APPLICATION_VIEW];
  return {
    id: '65a1b2c3d4e5f60718293a4b',
    email,
    fullName: 'Taylor Example',
    phone: '+15551234567',
    role,
    accountStatus: 'ACTIVE',
    approvalStatus,
    organizationName: role === USER_ROLES.EMERGENCY_RESPONDER ? 'City General Hospital' : null,
    designation: role === USER_ROLES.EMERGENCY_RESPONDER ? 'Paramedic' : null,
    isEmailVerified: false,
    createdAt: '2026-12-01T10:00:00Z',
    accessGranted: granted,
    permissions,
  };
}

export function mockSession(user: AuthUser = mockUser()): AuthSession {
  return {
    user,
    tokens: { accessToken: 'msw-access-token', tokenType: 'bearer', expiresIn: 900 },
  };
}

export function errorEnvelope(status: number, code: string, message: string, details?: unknown) {
  return HttpResponse.json(
    { error: { code, message, details: details ?? null, requestId: 'req_msw' } },
    { status },
  );
}

function missingPortal(request: Request) {
  return request.headers.get(PORTAL_HEADER) !== appConfig.portal.id;
}

interface RegistrationBody {
  fullName: string;
  email: string;
  phone: string;
  organizationName?: string;
  designation?: string;
  address?: string;
  role?: unknown;
}

function registrationResponse(body: RegistrationBody, responder: boolean) {
  if (body.role !== undefined) {
    // The real backend forbids unknown fields (role injection is a 422).
    return errorEnvelope(422, 'VALIDATION_ERROR', 'Request validation failed.', [
      { field: 'body.role', message: 'Extra inputs are not permitted' },
    ]);
  }
  if (body.email === TAKEN_EMAIL) {
    return errorEnvelope(
      HTTP_STATUS.CONFLICT,
      'EMAIL_ALREADY_REGISTERED',
      'An account with this email address already exists.',
    );
  }
  const role = responder ? USER_ROLES.EMERGENCY_RESPONDER : USER_ROLES.USER;
  const {
    accessGranted: _granted,
    permissions: _permissions,
    ...account
  } = mockUser(role, body.email, responder ? 'PENDING' : 'NOT_REQUIRED');
  return HttpResponse.json(
    {
      data: {
        ...account,
        fullName: body.fullName,
        phone: body.phone,
        organizationName: body.organizationName ?? null,
        designation: body.designation ?? null,
        address: body.address ?? null,
      },
      message: responder
        ? 'Application submitted. An administrator must approve it before you can use responder features.'
        : 'Registration successful. You can now sign in.',
    },
    { status: 201 },
  );
}

export const handlers = [
  http.post(`${baseUrl}${API_ENDPOINTS.AUTH.REGISTER}`, async ({ request }) =>
    registrationResponse((await request.json()) as RegistrationBody, false),
  ),

  http.post(`${baseUrl}${API_ENDPOINTS.AUTH.RESPONDER_REGISTER}`, async ({ request }) =>
    registrationResponse((await request.json()) as RegistrationBody, true),
  ),

  http.post(`${baseUrl}${API_ENDPOINTS.AUTH.LOGIN}`, async ({ request }) => {
    if (missingPortal(request)) {
      return errorEnvelope(HTTP_STATUS.FORBIDDEN, 'CSRF_VALIDATION_FAILED', 'Missing header.');
    }
    const body = (await request.json()) as { email?: string; password?: string };
    if (body.password !== MOCK_PASSWORD) {
      return errorEnvelope(
        HTTP_STATUS.UNAUTHORIZED,
        'AUTHENTICATION_FAILED',
        'Invalid email or password.',
      );
    }
    if (body.email === FOREIGN_ROLE_EMAIL) {
      return errorEnvelope(
        HTTP_STATUS.FORBIDDEN,
        'PORTAL_ACCESS_DENIED',
        'This account cannot sign in to this application.',
      );
    }
    return HttpResponse.json({ data: mockSession(mockUser(PORTAL_ROLE, body.email)) });
  }),

  http.post(`${baseUrl}${API_ENDPOINTS.AUTH.REFRESH}`, ({ request }) => {
    if (missingPortal(request)) {
      return errorEnvelope(HTTP_STATUS.FORBIDDEN, 'CSRF_VALIDATION_FAILED', 'Missing header.');
    }
    return errorEnvelope(
      HTTP_STATUS.UNAUTHORIZED,
      'AUTHENTICATION_FAILED',
      'Your session is invalid or has expired. Please sign in again.',
    );
  }),

  http.post(`${baseUrl}${API_ENDPOINTS.AUTH.LOGOUT}`, () =>
    HttpResponse.json({ message: 'Signed out successfully.' }),
  ),

  http.get(`${baseUrl}${API_ENDPOINTS.AUTH.ME}`, ({ request }) => {
    if (!request.headers.get('Authorization')) {
      return errorEnvelope(
        HTTP_STATUS.UNAUTHORIZED,
        'AUTHENTICATION_FAILED',
        'Authentication is required.',
      );
    }
    return HttpResponse.json({ data: mockUser() });
  }),
];
