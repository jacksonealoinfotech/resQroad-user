import { type ReactNode, useEffect, useMemo, useSyncExternalStore } from 'react';

import { RealtimeContext, type RealtimeContextValue } from '@/features/realtime/realtime.context';
import { realtimeClient } from '@/features/realtime/realtime.instance';
import { useIsAuthenticated } from '@/stores/auth.store';

const subscribe: RealtimeContextValue['subscribe'] = (listener) =>
  realtimeClient.subscribe(listener);

/**
 * Owns the app's single realtime socket: connected while a user is signed in, closed on logout.
 * Mount once, inside the auth session initializer. Pages never open sockets themselves.
 */
export function RealtimeProvider({ children }: { children: ReactNode }) {
  const isAuthenticated = useIsAuthenticated();
  const status = useSyncExternalStore(realtimeClient.onStatusChange, realtimeClient.getStatus);

  useEffect(() => {
    if (!isAuthenticated) {
      return undefined;
    }
    realtimeClient.acquire();
    return () => {
      realtimeClient.release();
    };
  }, [isAuthenticated]);

  const value = useMemo<RealtimeContextValue>(() => ({ status, subscribe }), [status]);

  return <RealtimeContext.Provider value={value}>{children}</RealtimeContext.Provider>;
}
