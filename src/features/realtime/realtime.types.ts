export type RealtimeEventName =
  | 'video.uploaded'
  | 'video.deleted'
  | 'detection.queued'
  | 'detection.processing'
  | 'detection.progress'
  | 'detection.completed'
  | 'detection.failed'
  | 'camera.linked'
  | 'camera.updated'
  | 'camera.unlinked'
  | 'camera.status'
  | 'incident.detected'
  | 'incident.updated'
  | 'notification.created'
  | 'user.updated'
  | 'user.password_reset'
  | 'responder.approved'
  | 'responder.rejected';

/** A "something changed" signal. `data` is a small hint; the source of truth is the REST API. */
export interface RealtimeEvent {
  type: 'event';
  event: RealtimeEventName | (string & {});
  resource: string;
  action: string;
  id: string | null;
  data: Record<string, unknown>;
  at: string;
}

export interface RealtimeReadyMessage {
  type: 'ready';
  user: { id: string; fullName: string };
  events: string[];
}

export type RealtimeServerMessage =
  | RealtimeEvent
  | RealtimeReadyMessage
  | { type: 'ping' }
  | { type: string; [key: string]: unknown };

export type RealtimeConnectionStatus = 'idle' | 'connecting' | 'open' | 'reconnecting' | 'closed';

export type RealtimeListener = (event: RealtimeEvent) => void;
