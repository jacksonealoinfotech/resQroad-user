import { authApi } from '@/features/auth/api/auth.api';
import { queryClient } from '@/lib/query-client';
import { notify } from '@/services/notification.service';
import { useAuthStore } from '@/stores/auth.store';

/**
 * Ends the local session when the server revokes it (blocked account, admin password reset,
 * unrecoverable token). ProtectedRoute then redirects to the login page.
 */
export function forceLogout(message: string): void {
  const wasAuthenticated = useAuthStore.getState().status === 'authenticated';
  // Best effort: clears the refresh cookie. The server may already have revoked the session.
  authApi.logout().catch(() => undefined);
  useAuthStore.getState().clearSession();
  queryClient.clear();
  if (wasAuthenticated) {
    notify.error(message);
  }
}
