import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it } from 'vitest';

import { appConfig } from '@/config/app.config';
import { API_ENDPOINTS, PORTAL_HEADER } from '@/constants/api.constants';
import { authApi } from '@/features/auth/api/auth.api';
import { tokenService } from '@/services/token.service';

import { FOREIGN_ROLE, mockSession, mockUser, PORTAL_ROLE } from '../mocks/handlers';
import { server } from '../mocks/server';

const baseUrl = appConfig.api.baseUrl;

describe('authApi session handling', () => {
  beforeEach(() => {
    tokenService.clearTokens();
  });

  it('restoreSession resolves null when there is no refresh cookie (signed out)', async () => {
    await expect(authApi.restoreSession()).resolves.toBeNull();
    expect(tokenService.getAccessToken()).toBeNull();
  });

  it('restoreSession uses the refresh cookie, sends the portal header and stores the token', async () => {
    let portalHeader: string | null = null;
    let credentialsMode: RequestCredentials | undefined;
    server.use(
      http.post(`${baseUrl}${API_ENDPOINTS.AUTH.REFRESH}`, ({ request }) => {
        portalHeader = request.headers.get(PORTAL_HEADER);
        credentialsMode = request.credentials;
        return HttpResponse.json({ data: mockSession() });
      }),
    );

    const session = await authApi.restoreSession();

    expect(session?.user.role).toBe(PORTAL_ROLE);
    expect(portalHeader).toBe(appConfig.portal.id);
    expect(credentialsMode).toBe('include');
    expect(tokenService.getAccessToken()).toBe('msw-access-token');
    // expiresIn (seconds) is converted to an absolute in-memory expiry
    expect(session?.tokens?.expiresAt).toBeGreaterThan(Date.now());
  });

  it('restoreSession refuses a session whose role belongs to the other app', async () => {
    server.use(
      http.post(`${baseUrl}${API_ENDPOINTS.AUTH.REFRESH}`, () =>
        HttpResponse.json({ data: mockSession(mockUser(FOREIGN_ROLE)) }),
      ),
    );

    await expect(authApi.restoreSession()).rejects.toMatchObject({
      code: 'PORTAL_ACCESS_DENIED',
    });
  });

  it('concurrent restore attempts share a single refresh (one cookie rotation)', async () => {
    let refreshCalls = 0;
    server.use(
      http.post(`${baseUrl}${API_ENDPOINTS.AUTH.REFRESH}`, async () => {
        refreshCalls += 1;
        await new Promise((resolve) => setTimeout(resolve, 20));
        return HttpResponse.json({ data: mockSession() });
      }),
    );

    await Promise.all([authApi.restoreSession(), authApi.restoreSession()]);
    expect(refreshCalls).toBe(1);
  });

  it('getCurrentUser returns the /auth/me profile with the bearer token', async () => {
    tokenService.setTokens({ accessToken: 'msw-access-token' });
    const user = await authApi.getCurrentUser();
    expect(user.email).toBe('me@saferoad.example');
  });

  it('getCurrentUser fails with 401 when unauthenticated', async () => {
    await expect(authApi.getCurrentUser()).rejects.toMatchObject({ status: 401 });
  });
});
