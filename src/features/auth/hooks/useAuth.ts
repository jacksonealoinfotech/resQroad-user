import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';

import { ROUTES } from '@/constants/route.constants';
import { authApi } from '@/features/auth/api/auth.api';
import { notify } from '@/services/notification.service';
import { useAuthStore } from '@/stores/auth.store';
import type {
  ForgotPasswordPayload,
  LoginCredentials,
  RegisterPayload,
  ResetPasswordPayload,
  ResponderRegisterPayload,
} from '@/types';

export function useLoginMutation() {
  const setSession = useAuthStore((state) => state.setSession);

  return useMutation({
    mutationFn: (credentials: LoginCredentials) => authApi.login(credentials),
    meta: { suppressErrorToast: true },
    onSuccess: (session) => {
      setSession(session);
      notify.success(`Welcome, ${session.user.fullName}`);
    },
  });
}

export function useRegisterMutation() {
  return useMutation({
    mutationFn: (payload: RegisterPayload) => authApi.register(payload),
    meta: { suppressErrorToast: true },
  });
}

export function useResponderRegisterMutation() {
  return useMutation({
    mutationFn: (payload: ResponderRegisterPayload) => authApi.registerResponder(payload),
    meta: { suppressErrorToast: true },
  });
}

export function useForgotPasswordMutation() {
  return useMutation({
    mutationFn: (payload: ForgotPasswordPayload) => authApi.forgotPassword(payload),
    onSuccess: () => {
      notify.success('If an account exists, reset instructions have been sent.');
    },
  });
}

export function useResetPasswordMutation() {
  const navigate = useNavigate();

  return useMutation({
    mutationFn: (payload: ResetPasswordPayload) => authApi.resetPassword(payload),
    onSuccess: () => {
      notify.success('Password updated. Please sign in with your new password.');
      void navigate(ROUTES.LOGIN, { replace: true });
    },
  });
}

export function useLogout() {
  const clearSession = useAuthStore((state) => state.clearSession);
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      // The local session is cleared regardless; the server session expires on its own.
    } finally {
      clearSession();
      queryClient.clear();
      notify.info('You have been signed out.');
      void navigate(ROUTES.LOGIN, { replace: true });
    }
  }, [clearSession, navigate, queryClient]);
}
