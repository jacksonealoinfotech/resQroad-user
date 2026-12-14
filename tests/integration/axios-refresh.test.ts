import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { appConfig } from '@/config/app.config';
import { API_ENDPOINTS, HTTP_STATUS } from '@/constants/api.constants';
import { apiClient, registerSessionExpiredHandler } from '@/lib/axios';
import { tokenService } from '@/services/token.service';

import { mockUser } from '../mocks/handlers';
import { server } from '../mocks/server';

describe('Axios refresh token & error normalization behavior', () => {
  const baseUrl = appConfig.api.baseUrl;

  beforeEach(() => {
    tokenService.clearTokens();
  });

  it('refreshes token once for concurrent 401 responses and retries failed requests', async () => {
    let refreshCallCount = 0;
    let protectedAttemptCount = 0;

    tokenService.setTokens({ accessToken: 'expired-token' });

    server.use(
      http.get(`${baseUrl}/test-protected`, ({ request }) => {
        protectedAttemptCount += 1;
        const authHeader = request.headers.get('Authorization');

        if (authHeader !== 'Bearer fresh-token') {
          return HttpResponse.json(
            { message: 'Token expired' },
            { status: HTTP_STATUS.UNAUTHORIZED },
          );
        }

        return HttpResponse.json({ ok: true, count: protectedAttemptCount });
      }),
      http.post(`${baseUrl}${API_ENDPOINTS.AUTH.REFRESH}`, () => {
        refreshCallCount += 1;
        return HttpResponse.json({
          data: { user: mockUser(), tokens: { accessToken: 'fresh-token' } },
        });
      }),
    );

    const [res1, res2] = await Promise.all([
      apiClient.get<{ ok: boolean }>('/test-protected'),
      apiClient.get<{ ok: boolean }>('/test-protected'),
    ]);

    expect(refreshCallCount).toBe(1);
    expect(res1.data.ok).toBe(true);
    expect(res2.data.ok).toBe(true);
    expect(tokenService.getAccessToken()).toBe('fresh-token');
  });

  it('invokes session expired callback when refresh fails', async () => {
    const onExpired = vi.fn();
    const unregister = registerSessionExpiredHandler(onExpired);

    tokenService.setTokens({ accessToken: 'expired-token' });

    server.use(
      http.get(`${baseUrl}/test-protected`, () =>
        HttpResponse.json({ message: 'Unauthorized' }, { status: HTTP_STATUS.UNAUTHORIZED }),
      ),
      http.post(`${baseUrl}${API_ENDPOINTS.AUTH.REFRESH}`, () =>
        HttpResponse.json(
          { error: { code: 'AUTHENTICATION_FAILED', message: 'Refresh expired' } },
          { status: HTTP_STATUS.UNAUTHORIZED },
        ),
      ),
    );

    await expect(apiClient.get('/test-protected')).rejects.toMatchObject({
      name: 'ApiError',
      status: HTTP_STATUS.UNAUTHORIZED,
    });

    expect(onExpired).toHaveBeenCalledTimes(1);
    expect(tokenService.getAccessToken()).toBeNull();
    unregister();
  });
});
