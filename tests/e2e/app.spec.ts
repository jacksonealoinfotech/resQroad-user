import { expect, type Page, type Route, test } from '@playwright/test';

/**
 * Browser flow against a mocked SafeRoad auth API (same contract as the real backend).
 * The portal id is read from the first auth request, so this spec is identical in both apps.
 */

const PASSWORD = 'Correct-Password-1!';
const PORTAL_ROLE: Record<string, { role: string; home: RegExp }> = {
  admin: { role: 'ADMIN', home: /\/admin$/ },
  user: { role: 'USER', home: /\/app$/ },
};

async function json(route: Route, status: number, body: unknown) {
  await route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });
}

async function mockBackend(page: Page, portalId: string, state: { signedIn: boolean }) {
  const { role } = PORTAL_ROLE[portalId] ?? { role: 'USER' };
  const session = {
    data: {
      user: {
        id: '65a1b2c3d4e5f60718293a4b',
        email: 'me@saferoad.example',
        fullName: 'Taylor Example',
        phone: '+15551234567',
        role,
        accountStatus: 'ACTIVE',
        approvalStatus: 'NOT_REQUIRED',
        accessGranted: true,
        createdAt: '2026-12-01T10:00:00Z',
        permissions: ['dashboard:view', 'profile:manage'],
      },
      tokens: { accessToken: 'e2e-access', tokenType: 'bearer', expiresIn: 900 },
    },
  };
  const unauthorized = {
    error: { code: 'AUTHENTICATION_FAILED', message: 'Invalid email or password.' },
  };

  await page.route('**/api/v1/auth/**', async (route) => {
    const request = route.request();
    const path = new URL(request.url()).pathname;
    if (request.headers()['x-saferoad-client'] !== portalId) {
      return json(route, 403, { error: { code: 'CSRF_VALIDATION_FAILED', message: 'Missing' } });
    }
    if (path.endsWith('/auth/login')) {
      const body = request.postDataJSON() as { password: string };
      if (body.password !== PASSWORD) return json(route, 401, unauthorized);
      state.signedIn = true;
      return json(route, 200, session);
    }
    if (path.endsWith('/auth/refresh')) {
      return state.signedIn ? json(route, 200, session) : json(route, 401, unauthorized);
    }
    if (path.endsWith('/auth/logout')) {
      state.signedIn = false;
      return json(route, 200, { message: 'Signed out successfully.' });
    }
    return json(route, 404, { error: { code: 'RESOURCE_NOT_FOUND', message: 'Not found' } });
  });
}

test.describe('SafeRoad authentication flow', () => {
  test('protects routes, signs in to the role area, restores the session and signs out', async ({
    page,
  }) => {
    let portalId = '';
    const state = { signedIn: false };

    await page.route('**/api/v1/auth/refresh', async (route) => {
      portalId = route.request().headers()['x-saferoad-client'] ?? '';
      await json(route, 401, { error: { code: 'AUTHENTICATION_FAILED', message: 'No session' } });
    });

    // Unauthenticated access to the root redirects to login
    await page.goto('/');
    await expect(page).toHaveURL(/\/login/);
    expect(['admin', 'user']).toContain(portalId);
    const home = PORTAL_ROLE[portalId]?.home ?? /\/app$/;

    await page.unrouteAll();
    await mockBackend(page, portalId, state);

    await page.getByLabel(/email address/i).fill('me@saferoad.example');
    await page.getByLabel(/^password/i).fill('nope');
    await page.getByRole('button', { name: /sign in/i }).click();
    await expect(page.getByText('Invalid email or password.')).toBeVisible();

    await page.getByLabel(/^password/i).fill(PASSWORD);
    await page.getByRole('button', { name: /sign in/i }).click();
    await expect(page).toHaveURL(home);
    await expect(page.getByRole('heading', { name: /welcome, taylor/i })).toBeVisible();

    await page.reload();
    await expect(page.getByRole('heading', { name: /welcome, taylor/i })).toBeVisible();

    await page.getByRole('button', { name: /open user account menu/i }).click();
    await page.getByText('Sign out').click();
    await expect(page).toHaveURL(/\/login/);

    await page.goto('/non-existent-route');
    await expect(page.getByRole('heading', { name: /page not found/i })).toBeVisible();
  });
});
