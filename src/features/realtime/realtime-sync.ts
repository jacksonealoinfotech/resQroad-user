import type { QueryKey } from '@tanstack/react-query';

import { QUERY_KEYS } from '@/constants/query-keys';
import { authApi } from '@/features/auth/api/auth.api';
import { forceLogout } from '@/features/auth/lib/force-logout';
import type { VideoListResult } from '@/features/dashboard/api/video.api';
import { useDetectionProgressStore } from '@/features/realtime/detection-progress.store';
import type { RealtimeEvent } from '@/features/realtime/realtime.types';
import { queryClient } from '@/lib/query-client';
import { notify } from '@/services/notification.service';
import { useAuthStore } from '@/stores/auth.store';

/**
 * The ONE place that maps realtime events to data refreshes. Events only say "something changed";
 * the data always comes back through the REST API via React Query invalidation, which refetches
 * just the queries of pages that are mounted (inactive ones are marked stale for next time).
 * The exceptions are live detection progress (local state) and toasts.
 */

const COALESCE_MS = 300;
const scheduled = new Map<string, ReturnType<typeof setTimeout>>();
/** Video filenames learned from `detection.queued`, for completion toasts. */
const videoNames = new Map<string, string>();

/** Runs `task` once per key per 300 ms window, so a burst of events causes one request. */
function schedule(key: string, task: () => void): void {
  if (scheduled.has(key)) {
    return;
  }
  scheduled.set(
    key,
    setTimeout(() => {
      scheduled.delete(key);
      task();
    }, COALESCE_MS),
  );
}

function invalidate(queryKey: QueryKey): void {
  schedule(`query:${JSON.stringify(queryKey)}`, () => {
    void queryClient.invalidateQueries({ queryKey });
  });
}

function refreshCurrentUser(): void {
  invalidate(QUERY_KEYS.currentUser);
  schedule('user', () => {
    authApi
      .getCurrentUser()
      .then((user) => {
        if (useAuthStore.getState().status === 'authenticated') {
          useAuthStore.getState().setUser(user);
        }
      })
      .catch(() => {
        // A 401 is handled by the axios refresh flow; anything else waits for the next event.
      });
  });
}

function text(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() ? value : undefined;
}

function findVideoName(videoId: string | undefined, data: Record<string, unknown>): string {
  const fromEvent = text(data.videoFilename) ?? text(data.filename);
  if (fromEvent) {
    return fromEvent;
  }
  if (!videoId) {
    return 'your video';
  }
  const remembered = videoNames.get(videoId);
  if (remembered) {
    return remembered;
  }
  for (const [, list] of queryClient.getQueriesData<VideoListResult>({
    queryKey: QUERY_KEYS.myVideos,
  })) {
    const video = list?.items.find((item) => item.id === videoId);
    if (video) {
      return video.filename;
    }
  }
  return 'your video';
}

function invalidateDetectionLists(): void {
  invalidate(QUERY_KEYS.myVideos);
  invalidate(QUERY_KEYS.detectionsList);
  invalidate(QUERY_KEYS.detectionsOngoing);
}

function invalidateCameras(cameraId: string | undefined): void {
  invalidate(QUERY_KEYS.cameras);
  invalidate(QUERY_KEYS.camerasSummary);
  if (cameraId) {
    invalidate(QUERY_KEYS.camera(cameraId));
  }
}

export function handleRealtimeEvent(event: RealtimeEvent): void {
  const data = event.data;
  const videoId = text(data.videoId);

  switch (event.event) {
    case 'video.uploaded':
    case 'video.deleted':
      invalidate(QUERY_KEYS.myVideos);
      invalidate(QUERY_KEYS.detectionsDashboard);
      return;

    case 'detection.queued':
    case 'detection.processing': {
      const filename = text(data.videoFilename);
      if (videoId && filename) {
        videoNames.set(videoId, filename);
      }
      invalidateDetectionLists();
      return;
    }

    case 'detection.progress':
      // Progress only updates local state; it never triggers a refetch.
      if (videoId && typeof data.progress === 'number') {
        useDetectionProgressStore.getState().setProgress(videoId, data.progress);
      }
      return;

    case 'detection.completed':
    case 'detection.failed': {
      invalidateDetectionLists();
      invalidate(QUERY_KEYS.detectionsDashboard);
      invalidate(QUERY_KEYS.detectionsMap);
      const name = findVideoName(videoId, data);
      if (videoId) {
        invalidate(QUERY_KEYS.videoResults(videoId));
        useDetectionProgressStore.getState().clearProgress(videoId);
        videoNames.delete(videoId);
      }
      if (event.event === 'detection.failed') {
        notify.error('Detection failed', name);
      } else if (data.accidentDetected === true) {
        notify.error(`Accident detected in ${name}`);
      } else {
        notify.success('No accident found', name);
      }
      return;
    }

    case 'camera.linked':
    case 'camera.updated':
    case 'camera.unlinked':
    case 'camera.status':
      invalidateCameras(text(data.cameraId));
      return;

    case 'incident.detected': {
      invalidate(QUERY_KEYS.incidents);
      invalidate(QUERY_KEYS.camerasSummary);
      invalidate(QUERY_KEYS.detectionsDashboard);
      const camera = text(data.cameraName) ?? text(data.name);
      notify.alert(
        'Live accident detected on your camera',
        camera ? `Camera: ${camera}` : 'Check your camera incidents now.',
      );
      return;
    }

    case 'incident.updated': {
      invalidate(QUERY_KEYS.incidents);
      const incidentId = text(data.incidentId);
      if (incidentId) {
        invalidate(QUERY_KEYS.incident(incidentId));
      }
      return;
    }

    case 'notification.created':
      invalidate(QUERY_KEYS.notificationsUnreadCount);
      invalidate(QUERY_KEYS.notifications);
      notify.info(text(data.title) ?? 'New notification', text(data.message));
      return;

    case 'user.updated':
      refreshCurrentUser();
      return;

    case 'user.password_reset':
      forceLogout('Your password was reset by an administrator. Please sign in again.');
      return;

    case 'responder.approved':
    case 'responder.rejected':
      // Role-based navigation and route guards read the stored user, so refreshing it updates them.
      refreshCurrentUser();
      if (event.event === 'responder.approved') {
        notify.success('Your responder application was approved.');
      } else {
        notify.error('Your responder application was rejected.');
      }
      return;

    default:
      return;
  }
}

/** After a reconnect: events are not replayed, so refetch everything currently on screen. */
export function resyncAfterReconnect(): void {
  schedule('resync', () => {
    void queryClient.invalidateQueries();
  });
  refreshCurrentUser();
}

/** Drops per-session state on logout. */
export function resetRealtimeSync(): void {
  for (const timer of scheduled.values()) {
    clearTimeout(timer);
  }
  scheduled.clear();
  videoNames.clear();
  useDetectionProgressStore.getState().reset();
}
