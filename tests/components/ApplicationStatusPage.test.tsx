import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';

import { appConfig } from '@/config/app.config';
import { API_ENDPOINTS } from '@/constants/api.constants';
import { USER_ROLES } from '@/constants/app.constants';
import { ROUTES } from '@/constants/route.constants';
import { ApplicationStatusPage } from '@/features/auth/pages/ApplicationStatusPage';
import { useAuthStore } from '@/stores/auth.store';

import { mockSession, mockUser } from '../mocks/handlers';
import { server } from '../mocks/server';
import { renderWithProviders } from '../utils/render';

const responder = (approval: 'PENDING' | 'REJECTED' | 'APPROVED') =>
  mockUser(USER_ROLES.EMERGENCY_RESPONDER, 'medic@hospital.example', approval);

function renderPage() {
  return renderWithProviders(
    <Routes>
      <Route path={ROUTES.APPLICATION_STATUS} element={<ApplicationStatusPage />} />
      <Route path={ROUTES.RESPONDER_HOME} element={<div>Responder Home</div>} />
      <Route path={ROUTES.LOGIN} element={<div>Login Screen</div>} />
    </Routes>,
    { initialEntries: [ROUTES.APPLICATION_STATUS] },
  );
}

describe('ApplicationStatusPage', () => {
  beforeEach(() => {
    useAuthStore.getState().clearSession();
  });

  it('shows a pending application with its organization', () => {
    useAuthStore.getState().setSession(mockSession(responder('PENDING')));
    renderPage();
    expect(screen.getByTestId('application-status')).toHaveTextContent('Pending approval');
    expect(screen.getByText('City General Hospital')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /check status/i })).toBeInTheDocument();
  });

  it('shows a rejected application without a refresh button', () => {
    useAuthStore.getState().setSession(mockSession(responder('REJECTED')));
    renderPage();
    expect(screen.getByTestId('application-status')).toHaveTextContent('Rejected');
    expect(screen.queryByRole('button', { name: /check status/i })).not.toBeInTheDocument();
  });

  it('moves to the responder area once the application is approved', async () => {
    server.use(
      http.get(`${appConfig.api.baseUrl}${API_ENDPOINTS.AUTH.ME}`, () =>
        HttpResponse.json({ data: responder('APPROVED') }),
      ),
    );
    useAuthStore.getState().setSession(mockSession(responder('PENDING')));
    renderPage();

    await userEvent.setup().click(screen.getByRole('button', { name: /check status/i }));

    expect(await screen.findByText('Responder Home')).toBeInTheDocument();
    expect(useAuthStore.getState().user?.accessGranted).toBe(true);
  });

  it('sends signed-out visitors to sign in', () => {
    renderPage();
    expect(screen.getByText('Login Screen')).toBeInTheDocument();
  });
});
