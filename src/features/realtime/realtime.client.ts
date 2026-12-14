import type {
  RealtimeConnectionStatus,
  RealtimeEvent,
  RealtimeListener,
  RealtimeServerMessage,
} from '@/features/realtime/realtime.types';

/** Close codes sent by the backend's /ws/user endpoint. */
export const REALTIME_CLOSE_CODES = {
  NORMAL: 1000,
  GOING_AWAY: 1001,
  ABNORMAL: 1006,
  POLICY_VIOLATION: 1008,
  AUTH_TIMEOUT_LEGACY: 4008,
  UNAUTHORIZED: 4401,
  FORBIDDEN: 4403,
  AUTH_TIMEOUT: 4408,
} as const;

const BACKOFF_BASE_MS = 1_000;
const BACKOFF_MAX_MS = 30_000;
/** 1008 means this origin is not allowed: a configuration problem that a fast retry cannot fix. */
const POLICY_VIOLATION_RETRY_MS = 60_000;
/** 4401s in a row (without a `ready`) before we stop refreshing and give up on the session. */
const MAX_CONSECUTIVE_AUTH_FAILURES = 2;

export type RefreshOutcome = 'refreshed' | 'rejected' | 'unavailable';

export interface RealtimeClientOptions {
  /** Full socket URL, e.g. wss://api.example.com/api/v1/ws/user. Never carries the token. */
  getUrl: () => string;
  getAccessToken: () => string | null;
  /** Called with the new value whenever the access token changes. */
  subscribeToToken: (listener: (token: string | null) => void) => () => void;
  /** Runs the app's refresh-token flow. */
  refreshAccessToken: () => Promise<RefreshOutcome>;
  /** The session cannot be recovered (refresh rejected): log the user out. */
  onSessionExpired: () => void;
  /** 4403: the account was blocked or access was revoked: log the user out. */
  onAccessRevoked: () => void;
  /** A `ready` after a reconnect: events were missed, so refetch whatever is on screen. */
  onResync: () => void;
  /** Called after the client stops (logout), to drop per-session state. */
  onStopped?: () => void;
  createSocket?: (url: string) => WebSocket;
  logger?: Pick<Console, 'info' | 'warn' | 'error'>;
}

/**
 * The app's single realtime connection. React code never touches the socket: it calls
 * `acquire`/`release` (from the provider) and `subscribe` (from hooks).
 */
export class RealtimeClient {
  private readonly options: Required<Omit<RealtimeClientOptions, 'onStopped'>> &
    Pick<RealtimeClientOptions, 'onStopped'>;
  private socket: WebSocket | null = null;
  private socketToken: string | null = null;
  private enabled = false;
  private refCount = 0;
  private attempt = 0;
  private authFailures = 0;
  private hasBeenReady = false;
  private refreshing = false;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private releaseTimer: ReturnType<typeof setTimeout> | null = null;
  private unsubscribeToken: (() => void) | null = null;
  private status: RealtimeConnectionStatus = 'idle';
  private readonly listeners = new Set<RealtimeListener>();
  private readonly statusListeners = new Set<() => void>();

  constructor(options: RealtimeClientOptions) {
    this.options = {
      createSocket: (url) => new WebSocket(url),
      logger: console,
      ...options,
    };
  }

  // ---- Lifecycle -------------------------------------------------------------------------------

  /**
   * Requests the connection. Paired with `release`; the disconnect is deferred one tick so the
   * mount → unmount → mount cycle of React StrictMode keeps a single socket.
   */
  acquire(): void {
    this.refCount += 1;
    if (this.releaseTimer) {
      clearTimeout(this.releaseTimer);
      this.releaseTimer = null;
    }
    if (!this.enabled) {
      this.start();
    }
  }

  release(): void {
    this.refCount = Math.max(0, this.refCount - 1);
    if (this.refCount > 0 || this.releaseTimer) {
      return;
    }
    this.releaseTimer = setTimeout(() => {
      this.releaseTimer = null;
      if (this.refCount === 0) {
        this.stop();
      }
    }, 0);
  }

  private start(): void {
    this.enabled = true;
    this.attempt = 0;
    this.authFailures = 0;
    this.hasBeenReady = false;
    this.unsubscribeToken = this.options.subscribeToToken((token) => {
      this.handleTokenChange(token);
    });
    this.open();
  }

  /** Disconnects for good (logout). Nothing reconnects until the next `acquire`. */
  stop(): void {
    if (!this.enabled) {
      return;
    }
    this.enabled = false;
    this.clearReconnectTimer();
    this.unsubscribeToken?.();
    this.unsubscribeToken = null;
    this.closeSocket(REALTIME_CLOSE_CODES.NORMAL, 'client stopped');
    this.hasBeenReady = false;
    this.setStatus('closed');
    this.options.onStopped?.();
  }

  // ---- Subscriptions ---------------------------------------------------------------------------

  subscribe(listener: RealtimeListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  getStatus = (): RealtimeConnectionStatus => this.status;

  onStatusChange = (listener: () => void): (() => void) => {
    this.statusListeners.add(listener);
    return () => {
      this.statusListeners.delete(listener);
    };
  };

  // ---- Connection ------------------------------------------------------------------------------

  private open(): void {
    if (!this.enabled || this.socket || this.refreshing) {
      return;
    }
    this.clearReconnectTimer();

    const token = this.options.getAccessToken();
    if (!token) {
      // The in-memory token expired: get a fresh one before connecting.
      void this.refreshThenOpen();
      return;
    }

    let socket: WebSocket;
    try {
      socket = this.options.createSocket(this.options.getUrl());
    } catch (error: unknown) {
      this.options.logger.error('[realtime] could not create socket', error);
      this.scheduleReconnect(this.nextBackoffDelay());
      return;
    }

    this.socket = socket;
    this.socketToken = token;
    this.setStatus(this.hasBeenReady ? 'reconnecting' : 'connecting');

    socket.onopen = () => {
      // Authenticate in the first frame; the token is never put in the URL.
      socket.send(JSON.stringify({ type: 'auth', token }));
    };
    socket.onmessage = (message: MessageEvent) => {
      this.handleMessage(message.data);
    };
    socket.onclose = (event: CloseEvent) => {
      if (this.socket !== socket) {
        return;
      }
      this.socket = null;
      this.socketToken = null;
      if (this.enabled) {
        this.handleClose(event.code, event.reason);
      }
    };
    // `error` is always followed by `close`, which drives the retry.
    socket.onerror = null;
  }

  private handleMessage(raw: unknown): void {
    if (typeof raw !== 'string') {
      return;
    }
    let message: RealtimeServerMessage;
    try {
      message = JSON.parse(raw) as RealtimeServerMessage;
    } catch {
      this.options.logger.warn('[realtime] ignoring non-JSON frame');
      return;
    }

    switch (message.type) {
      case 'ready': {
        this.attempt = 0;
        this.authFailures = 0;
        this.setStatus('open');
        if (this.hasBeenReady) {
          this.options.onResync();
        }
        this.hasBeenReady = true;
        return;
      }
      case 'event': {
        const event = message as RealtimeEvent;
        for (const listener of [...this.listeners]) {
          try {
            listener(event);
          } catch (error: unknown) {
            this.options.logger.error('[realtime] listener failed', error);
          }
        }
        return;
      }
      default:
        // `ping` (every 25 s) and unknown types need no reply.
        return;
    }
  }

  private handleClose(code: number, reason: string): void {
    switch (code) {
      case REALTIME_CLOSE_CODES.UNAUTHORIZED: {
        this.authFailures += 1;
        if (this.authFailures > MAX_CONSECUTIVE_AUTH_FAILURES) {
          this.stop();
          this.options.onSessionExpired();
          return;
        }
        this.setStatus('reconnecting');
        void this.refreshThenOpen();
        return;
      }
      case REALTIME_CLOSE_CODES.FORBIDDEN: {
        this.stop();
        this.options.onAccessRevoked();
        return;
      }
      case REALTIME_CLOSE_CODES.POLICY_VIOLATION: {
        this.options.logger.error(
          `[realtime] connection refused by origin policy (1008${reason ? `: ${reason}` : ''}). ` +
            "Check that the backend's allowed origins include this app.",
        );
        this.scheduleReconnect(POLICY_VIOLATION_RETRY_MS);
        return;
      }
      default:
        // 4408/4008 (auth timeout), 1001 (server restart), 1006 (network) and anything else.
        this.scheduleReconnect(this.nextBackoffDelay());
    }
  }

  private async refreshThenOpen(): Promise<void> {
    if (this.refreshing) {
      return;
    }
    this.refreshing = true;
    let outcome: RefreshOutcome;
    try {
      outcome = await this.options.refreshAccessToken();
    } catch {
      outcome = 'unavailable';
    } finally {
      this.refreshing = false;
    }
    if (!this.enabled) {
      return;
    }
    if (outcome === 'rejected') {
      this.stop();
      this.options.onSessionExpired();
      return;
    }
    if (outcome === 'unavailable') {
      // Network or server trouble, not a bad session: keep trying with back-off.
      this.scheduleReconnect(this.nextBackoffDelay());
      return;
    }
    // The token listener may already have reconnected with the new token.
    this.open();
  }

  private handleTokenChange(token: string | null): void {
    if (!this.enabled || !token || this.refreshing || token === this.socketToken) {
      return;
    }
    // A new access token: reconnect so the socket is authenticated as the current session.
    this.closeSocket(REALTIME_CLOSE_CODES.NORMAL, 'token changed');
    this.clearReconnectTimer();
    this.open();
  }

  // ---- Helpers ---------------------------------------------------------------------------------

  private nextBackoffDelay(): number {
    const delay = Math.min(BACKOFF_BASE_MS * 2 ** this.attempt, BACKOFF_MAX_MS);
    this.attempt += 1;
    return delay;
  }

  private scheduleReconnect(delayMs: number): void {
    this.clearReconnectTimer();
    this.setStatus('reconnecting');
    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      this.open();
    }, delayMs);
  }

  private clearReconnectTimer(): void {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
  }

  /** Closes the current socket without triggering the reconnect logic. */
  private closeSocket(code: number, reason: string): void {
    const socket = this.socket;
    if (!socket) {
      return;
    }
    this.socket = null;
    this.socketToken = null;
    socket.onopen = null;
    socket.onmessage = null;
    socket.onclose = null;
    if (socket.readyState === WebSocket.CONNECTING || socket.readyState === WebSocket.OPEN) {
      socket.close(code, reason);
    }
  }

  private setStatus(status: RealtimeConnectionStatus): void {
    if (this.status === status) {
      return;
    }
    this.status = status;
    for (const listener of this.statusListeners) {
      listener();
    }
  }
}

/** ws(s)://<host>/api/v1/ws/user, from VITE_API_WS_URL or the REST base URL (http→ws). */
export function buildRealtimeUrl(apiBaseUrl: string, path: string, wsBaseUrl?: string): string {
  const url = new URL(wsBaseUrl ?? apiBaseUrl);
  if (url.protocol === 'https:') {
    url.protocol = 'wss:';
  } else if (url.protocol === 'http:') {
    url.protocol = 'ws:';
  }
  url.pathname = `${url.pathname.replace(/\/{2,}/g, '/').replace(/\/+$/, '')}${path}`;
  url.search = '';
  url.hash = '';
  return url.toString();
}
