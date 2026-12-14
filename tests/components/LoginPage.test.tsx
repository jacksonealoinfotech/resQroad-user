import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';

import { appConfig } from '@/config/app.config';
import { LoginPage } from '@/features/auth/pages/LoginPage';
import { tokenService } from '@/services/token.service';
import { useAuthStore } from '@/stores/auth.store';

import { FOREIGN_ROLE_EMAIL, MOCK_PASSWORD, PORTAL_ROLE } from '../mocks/handlers';
import { renderWithProviders } from '../utils/render';

async function fillAndSubmit(email: string, password: string) {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText(/email address/i), email);
  await user.type(screen.getByLabelText(/^password/i), password);
  await user.click(screen.getByRole('button', { name: /sign in/i }));
}

describe('LoginPage', () => {
  beforeEach(() => {
    useAuthStore.getState().clearSession();
  });

  it('shows the app name and registration links only where registration is enabled', () => {
    renderWithProviders(<LoginPage />);
    expect(screen.getAllByText(appConfig.portal.appName).length).toBeGreaterThan(0);
    const createAccount = screen.queryByRole('button', { name: /create account/i });
    if (appConfig.portal.registrationEnabled) {
      expect(createAccount).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /join as responder/i })).toBeInTheDocument();
    } else {
      expect(createAccount).not.toBeInTheDocument();
    }
  });

  it('displays validation errors when submitting empty fields', async () => {
    const user = userEvent.setup();
    renderWithProviders(<LoginPage />);

    await user.click(screen.getByRole('button', { name: /sign in/i }));

    expect(await screen.findByText(/email address is required/i)).toBeInTheDocument();
    expect(await screen.findByText(/password is required/i)).toBeInTheDocument();
  });

  it('validates invalid email format', async () => {
    renderWithProviders(<LoginPage />);
    await fillAndSubmit('not-an-email', 'Secret123');
    expect(await screen.findByText(/enter a valid email address/i)).toBeInTheDocument();
  });

  it('offers a password visibility toggle', async () => {
    const user = userEvent.setup();
    renderWithProviders(<LoginPage />);
    const password = screen.getByLabelText(/^password/i);
    expect(password).toHaveAttribute('type', 'password');

    await user.click(screen.getByRole('img', { name: /eye-invisible/i }));
    expect(password).toHaveAttribute('type', 'text');
  });

  it('authenticates with valid credentials and keeps the token in memory only', async () => {
    renderWithProviders(<LoginPage />);
    await fillAndSubmit('me@saferoad.example', MOCK_PASSWORD);

    await waitFor(() => {
      expect(useAuthStore.getState().status).toBe('authenticated');
    });
    expect(useAuthStore.getState().user?.role).toBe(PORTAL_ROLE);
    expect(tokenService.getAccessToken()).toBe('msw-access-token');
    expect(JSON.stringify(window.localStorage)).not.toContain('msw-access-token');
    expect(JSON.stringify(window.localStorage)).not.toContain(MOCK_PASSWORD);
  });

  it('shows a generic error for wrong credentials', async () => {
    renderWithProviders(<LoginPage />);
    await fillAndSubmit('me@saferoad.example', 'wrong-password');

    expect(await screen.findByText('Invalid email or password.')).toBeInTheDocument();
    expect(useAuthStore.getState().status).not.toBe('authenticated');
  });

  it('explains when the account belongs to the other SafeRoad app', async () => {
    renderWithProviders(<LoginPage />);
    await fillAndSubmit(FOREIGN_ROLE_EMAIL, MOCK_PASSWORD);

    expect(await screen.findByText(appConfig.portal.wrongPortalMessage)).toBeInTheDocument();
    expect(useAuthStore.getState().status).not.toBe('authenticated');
  });
});
