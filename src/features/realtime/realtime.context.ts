import { createContext } from 'react';

import type {
  RealtimeConnectionStatus,
  RealtimeListener,
} from '@/features/realtime/realtime.types';

export interface RealtimeContextValue {
  status: RealtimeConnectionStatus;
  /** Listen to every realtime event; returns the unsubscribe function. */
  subscribe: (listener: RealtimeListener) => () => void;
}

export const RealtimeContext = createContext<RealtimeContextValue | null>(null);
