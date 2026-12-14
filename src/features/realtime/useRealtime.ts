import { useContext, useEffect, useRef } from 'react';

import { RealtimeContext } from '@/features/realtime/realtime.context';
import type { RealtimeConnectionStatus, RealtimeEvent } from '@/features/realtime/realtime.types';

/**
 * Runs `handler` for realtime events matching any entry of `filter`: an event name
 * (`detection.completed`) or a resource (`detections`). Unsubscribes on unmount.
 *
 * Most pages need none of this: React Query data is refreshed centrally in `realtime-sync.ts`.
 * Use it for page-local reactions that are not a query refetch.
 */
export function useRealtime(filter: readonly string[], handler: (event: RealtimeEvent) => void) {
  const context = useContext(RealtimeContext);
  if (!context) {
    throw new Error('useRealtime must be used inside <RealtimeProvider>.');
  }
  const { subscribe } = context;
  const handlerRef = useRef(handler);
  useEffect(() => {
    handlerRef.current = handler;
  });

  const filterKey = filter.join('|');
  useEffect(() => {
    const wanted = new Set(filterKey.split('|').filter(Boolean));
    return subscribe((event) => {
      if (wanted.size === 0 || wanted.has(event.event) || wanted.has(event.resource)) {
        handlerRef.current(event);
      }
    });
  }, [filterKey, subscribe]);
}

export function useRealtimeStatus(): RealtimeConnectionStatus {
  return useContext(RealtimeContext)?.status ?? 'idle';
}
