import { screen, waitFor } from '@testing-library/react';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import { Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';

import { ROUTES } from '@/constants/route.constants';
import { RegisterPage } from '@/features/auth/pages/RegisterPage';
import { ResponderRegisterPage } from '@/features/auth/pages/ResponderRegisterPage';

import { TAKEN_EMAIL } from '../mocks/handlers';
import { renderWithProviders } from '../utils/render';

const PASSWORD = 'Str0ng!Passw0rd';

async function fillCommon(user: UserEvent, email = 'asha@example.com') {
  await user.type(screen.getByLabelText(/full name/i), 'Asha Kumar');
  await user.type(screen.getByLabelText(/email/i), email);
  await user.type(screen.getByLabelText(/phone number/i), '+91 98765 43210');
  await user.type(screen.getByLabelText(/^password/i), PASSWORD);
  await user.type(screen.getByLabelText(/confirm password/i), PASSWORD);
}

function renderRegister() {
  return renderWithProviders(
    <Routes>
      <Route path={ROUTES.REGISTER} element={<RegisterPage />} />
      <Route path={ROUTES.LOGIN} element={<div>Login Screen</div>} />
    </Routes>,
    { initialEntries: [ROUTES.REGISTER] },
  );
}

describe('RegisterPage', () => {
  it('has no role selector', () => {
    renderRegister();
    expect(screen.queryByLabelText(/role/i)).not.toBeInTheDocument();
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument();
  });

  it('shows validation errors for an empty form', async () => {
    const user = userEvent.setup();
    renderRegister();
    await user.click(screen.getByRole('button', { name: /create account/i }));

    expect(await screen.findByText(/phone number is required/i)).toBeInTheDocument();
    expect(screen.getByText(/email address is required/i)).toBeInTheDocument();
  });

  it('reports mismatched passwords', async () => {
    const user = userEvent.setup();
    renderRegister();
    await user.type(screen.getByLabelText(/^password/i), PASSWORD);
    await user.type(screen.getByLabelText(/confirm password/i), 'Different1!');
    await user.click(screen.getByRole('button', { name: /create account/i }));

    expect(await screen.findByText('Passwords do not match')).toBeInTheDocument();
  });

  it('registers and continues to sign in', async () => {
    const user = userEvent.setup();
    renderRegister();
    await fillCommon(user);
    await user.click(screen.getByRole('button', { name: /create account/i }));

    expect(await screen.findByText('Login Screen')).toBeInTheDocument();
  });

  it('puts a duplicate-email conflict on the email field', async () => {
    const user = userEvent.setup();
    renderRegister();
    await fillCommon(user, TAKEN_EMAIL);
    await user.click(screen.getByRole('button', { name: /create account/i }));

    expect(
      await screen.findByText('An account with this email address already exists.'),
    ).toBeInTheDocument();
    expect(screen.queryByText('Login Screen')).not.toBeInTheDocument();
  });
});

describe('ResponderRegisterPage', () => {
  it('requires the responder details', async () => {
    const user = userEvent.setup();
    renderWithProviders(<ResponderRegisterPage />);
    await fillCommon(user);
    await user.click(screen.getByRole('button', { name: /submit application/i }));

    expect(await screen.findByText(/organization \/ hospital is required/i)).toBeInTheDocument();
    expect(screen.getByText(/designation is required/i)).toBeInTheDocument();
  });

  it('explains that approval is required after submitting', async () => {
    const user = userEvent.setup();
    renderWithProviders(<ResponderRegisterPage />);
    await fillCommon(user, 'medic@hospital.example');
    await user.type(screen.getByLabelText(/organization \/ hospital/i), 'City General Hospital');
    await user.type(screen.getByLabelText(/designation/i), 'Paramedic');
    await user.click(screen.getByRole('button', { name: /submit application/i }));

    expect(await screen.findByText('Application submitted')).toBeInTheDocument();
    expect(screen.getByText(/must approve your application/i)).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByText('Pending approval')).toBeInTheDocument();
    });
  });
});
