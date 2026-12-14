import { MotionConfig } from 'motion/react';
import { type ReactNode, useEffect } from 'react';
import { Toaster } from 'sonner';

import { QueryProvider } from '@/app/providers/QueryProvider';
import { ThemeProvider } from '@/app/providers/ThemeProvider';
import { ErrorBoundary } from '@/components/feedback/ErrorBoundary';
import { authApi } from '@/features/auth/api/auth.api';
import { RealtimeProvider } from '@/features/realtime/RealtimeProvider';
import { registerSessionExpiredHandler, registerSessionRefreshedHandler } from '@/lib/axios';
import { queryClient } from '@/lib/query-client';
import { notify } from '@/services/notification.service';
import { useAuthStore } from '@/stores/auth.store';
import { resolveThemeMode, useThemeMode } from '@/stores/theme.store';

export interface AppProvidersProps {
  children: ReactNode;
}

/**
 * Restores the session on page load from the HttpOnly refresh cookie (the access token lives in
 * memory and does not survive a reload), and wires session-expiry handling for the axios client.
 */
function AuthSessionInitializer({ children }: { children: ReactNode }) {
  const setInitializing = useAuthStore((state) => state.setInitializing);
  const setSession = useAuthStore((state) => state.setSession);
  const clearSession = useAuthStore((state) => state.clearSession);

  useEffect(() => {
    const unregisterExpired = registerSessionExpiredHandler(() => {
      const wasAuthenticated = useAuthStore.getState().status === 'authenticated';
      clearSession();
      queryClient.clear();
      if (wasAuthenticated) {
        notify.error('Your session has expired. Please sign in again.');
      }
    });
    const unregisterRefreshed = registerSessionRefreshedHandler((session) => {
      if (useAuthStore.getState().status === 'authenticated') {
        setSession(session);
      }
    });

    let active = true;

    async function initialize() {
      setInitializing();
      try {
        const session = await authApi.restoreSession();
        if (!active) {
          return;
        }
        if (session) {
          setSession(session);
        } else {
          clearSession();
        }
      } catch {
        if (active) {
          clearSession();
        }
      }
    }

    void initialize();

    return () => {
      active = false;
      unregisterExpired();
      unregisterRefreshed();
    };
  }, [clearSession, setInitializing, setSession]);

  return <>{children}</>;
}

function ThemedToaster() {
  const mode = useThemeMode();
  const resolved = resolveThemeMode(mode);

  return <Toaster richColors position="top-right" theme={resolved} closeButton />;
}

export function AppProviders({ children }: AppProvidersProps) {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <ThemeProvider>
          <QueryProvider>
            <AuthSessionInitializer>
              <RealtimeProvider>{children}</RealtimeProvider>
            </AuthSessionInitializer>
            <ThemedToaster />
          </QueryProvider>
        </ThemeProvider>
      </MotionConfig>
    </ErrorBoundary>
  );
}
