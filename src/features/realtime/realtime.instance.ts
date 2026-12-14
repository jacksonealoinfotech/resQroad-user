import { appConfig } from '@/config/app.config';
import { API_ENDPOINTS, HTTP_STATUS } from '@/constants/api.constants';
import { forceLogout } from '@/features/auth/lib/force-logout';
import { buildRealtimeUrl, RealtimeClient } from '@/features/realtime/realtime.client';
import {
  handleRealtimeEvent,
  resetRealtimeSync,
  resyncAfterReconnect,
} from '@/features/realtime/realtime-sync';
import { refreshSessionOnce } from '@/lib/axios';
import { tokenService } from '@/services/token.service';
import { isApiError } from '@/utils/error.utils';

/** The app-wide realtime client. Only `RealtimeProvider` starts or stops it. */
export const realtimeClient = new RealtimeClient({
  getUrl: () =>
    buildRealtimeUrl(appConfig.api.baseUrl, API_ENDPOINTS.REALTIME.USER, appConfig.api.wsBaseUrl),
  getAccessToken: () => tokenService.getAccessToken(),
  subscribeToToken: (listener) => tokenService.subscribe(listener),
  refreshAccessToken: async () => {
    try {
      await refreshSessionOnce();
      return 'refreshed';
    } catch (error: unknown) {
      const status = isApiError(error) ? error.status : undefined;
      return status === HTTP_STATUS.UNAUTHORIZED || status === HTTP_STATUS.FORBIDDEN
        ? 'rejected'
        : 'unavailable';
    }
  },
  onSessionExpired: () => {
    forceLogout('Your session has expired. Please sign in again.');
  },
  onAccessRevoked: () => {
    forceLogout('Your account was blocked or access was revoked.');
  },
  onResync: resyncAfterReconnect,
  onStopped: resetRealtimeSync,
});

realtimeClient.subscribe(handleRealtimeEvent);
