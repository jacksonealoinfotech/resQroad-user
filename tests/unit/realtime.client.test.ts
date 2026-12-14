import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  buildRealtimeUrl,
  RealtimeClient,
  type RealtimeClientOptions,
} from '@/features/realtime/realtime.client';

class FakeSocket {
  static instances: FakeSocket[] = [];
  readyState: number = WebSocket.CONNECTING;
  sent: string[] = [];
  closedWith: number | null = null;
  onopen: (() => void) | null = null;
  onmessage: ((event: { data: string }) => void) | null = null;
  onclose: ((event: { code: number; reason: string }) => void) | null = null;
  onerror: (() => void) | null = null;

  constructor(public url: string) {
    FakeSocket.instances.push(this);
  }

  send(data: string) {
    this.sent.push(data);
  }

  close(code: number) {
    this.closedWith = code;
    this.readyState = WebSocket.CLOSED;
  }

  // Test helpers: what the server would do.
  serverOpen() {
    this.readyState = WebSocket.OPEN;
    this.onopen?.();
  }

  serverSend(message: unknown) {
    this.onmessage?.({ data: JSON.stringify(message) });
  }

  serverClose(code: number) {
    this.readyState = WebSocket.CLOSED;
    this.onclose?.({ code, reason: '' });
  }
}

const READY = { type: 'ready', user: { id: 'u1', fullName: 'Test' }, events: [] };

function setup(overrides: Partial<RealtimeClientOptions> = {}) {
  let token: string | null = 'token-1';
  const tokenListeners = new Set<(value: string | null) => void>();
  const setToken = (value: string | null) => {
    token = value;
    for (const listener of tokenListeners) listener(value);
  };
  const options = {
    getUrl: () => 'ws://api.test/api/v1/ws/user',
    getAccessToken: () => token,
    subscribeToToken: (listener: (value: string | null) => void) => {
      tokenListeners.add(listener);
      return () => tokenListeners.delete(listener);
    },
    refreshAccessToken: vi.fn(() => {
      setToken('token-2');
      return Promise.resolve('refreshed' as const);
    }),
    onSessionExpired: vi.fn(),
    onAccessRevoked: vi.fn(),
    onResync: vi.fn(),
    createSocket: (url: string) => new FakeSocket(url) as unknown as WebSocket,
    logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn() },
    ...overrides,
  } satisfies RealtimeClientOptions;
  const client = new RealtimeClient(options);
  return { client, options, setToken };
}

const latest = () => FakeSocket.instances[FakeSocket.instances.length - 1];

describe('RealtimeClient', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    FakeSocket.instances = [];
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('sends the token as the first frame, never in the URL', () => {
    const { client } = setup();
    client.acquire();
    latest().serverOpen();

    expect(latest().url).not.toContain('token');
    expect(JSON.parse(latest().sent[0] ?? '')).toEqual({ type: 'auth', token: 'token-1' });
    client.stop();
  });

  it('keeps a single socket through a StrictMode mount/unmount/mount', async () => {
    const { client } = setup();
    client.acquire();
    client.release();
    client.acquire();
    await vi.runOnlyPendingTimersAsync();

    expect(FakeSocket.instances).toHaveLength(1);
    expect(latest().closedWith).toBeNull();
    client.stop();
  });

  it('delivers events to subscribers and ignores pings', () => {
    const { client } = setup();
    const listener = vi.fn();
    client.subscribe(listener);
    client.acquire();
    latest().serverOpen();
    latest().serverSend(READY);
    latest().serverSend({ type: 'ping' });
    latest().serverSend({ type: 'event', event: 'video.uploaded', resource: 'videos', data: {} });

    expect(listener).toHaveBeenCalledTimes(1);
    expect(listener.mock.calls[0]?.[0]).toMatchObject({ event: 'video.uploaded' });
    client.stop();
  });

  it('reconnects with exponential back-off and resyncs after a later ready', async () => {
    const { client, options } = setup();
    client.acquire();
    latest().serverOpen();
    latest().serverSend(READY);
    expect(options.onResync).not.toHaveBeenCalled();

    latest().serverClose(1006);
    await vi.advanceTimersByTimeAsync(999);
    expect(FakeSocket.instances).toHaveLength(1);
    await vi.advanceTimersByTimeAsync(1);
    expect(FakeSocket.instances).toHaveLength(2);

    latest().serverClose(1001);
    await vi.advanceTimersByTimeAsync(1999);
    expect(FakeSocket.instances).toHaveLength(2);
    await vi.advanceTimersByTimeAsync(1);
    expect(FakeSocket.instances).toHaveLength(3);

    latest().serverOpen();
    latest().serverSend(READY);
    expect(options.onResync).toHaveBeenCalledTimes(1);

    // Back-off was reset by `ready`.
    latest().serverClose(4408);
    await vi.advanceTimersByTimeAsync(1000);
    expect(FakeSocket.instances).toHaveLength(4);
    client.stop();
  });

  it('caps the back-off at 30 seconds', async () => {
    const { client } = setup();
    client.acquire();
    for (let i = 0; i < 8; i += 1) {
      latest().serverClose(1006);
      await vi.advanceTimersByTimeAsync(30_000);
    }
    const count = FakeSocket.instances.length;
    latest().serverClose(1006);
    await vi.advanceTimersByTimeAsync(29_999);
    expect(FakeSocket.instances).toHaveLength(count);
    await vi.advanceTimersByTimeAsync(1);
    expect(FakeSocket.instances).toHaveLength(count + 1);
    client.stop();
  });

  it('refreshes the token on 4401 and reconnects with the new one', async () => {
    const { client, options } = setup();
    client.acquire();
    latest().serverOpen();
    latest().serverClose(4401);
    await vi.runOnlyPendingTimersAsync();

    expect(options.refreshAccessToken).toHaveBeenCalledTimes(1);
    expect(FakeSocket.instances).toHaveLength(2);
    latest().serverOpen();
    expect(JSON.parse(latest().sent[0] ?? '')).toEqual({ type: 'auth', token: 'token-2' });
    client.stop();
  });

  it('logs out when the refresh after 4401 is rejected', async () => {
    const { client, options } = setup({
      refreshAccessToken: vi.fn(() => Promise.resolve('rejected' as const)),
    });
    client.acquire();
    latest().serverClose(4401);
    await vi.runOnlyPendingTimersAsync();

    expect(options.onSessionExpired).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(60_000);
    expect(FakeSocket.instances).toHaveLength(1);
  });

  it('logs out on 4403 and does not reconnect', async () => {
    const { client, options } = setup();
    client.acquire();
    latest().serverClose(4403);
    await vi.advanceTimersByTimeAsync(60_000);

    expect(options.onAccessRevoked).toHaveBeenCalledTimes(1);
    expect(FakeSocket.instances).toHaveLength(1);
  });

  it('waits a long time before retrying after 1008', async () => {
    const { client, options } = setup();
    client.acquire();
    latest().serverClose(1008);
    await vi.advanceTimersByTimeAsync(30_000);

    expect(options.logger.error).toHaveBeenCalled();
    expect(FakeSocket.instances).toHaveLength(1);
    client.stop();
  });

  it('reconnects when the access token changes', () => {
    const { client, setToken } = setup();
    client.acquire();
    const first = latest();
    first.serverOpen();
    setToken('token-9');

    expect(first.closedWith).toBe(1000);
    expect(FakeSocket.instances).toHaveLength(2);
    client.stop();
  });

  it('stays closed after logout', async () => {
    const { client } = setup();
    client.acquire();
    latest().serverOpen();
    client.release();
    await vi.runOnlyPendingTimersAsync();

    expect(latest().closedWith).toBe(1000);
    await vi.advanceTimersByTimeAsync(120_000);
    expect(FakeSocket.instances).toHaveLength(1);
    expect(client.getStatus()).toBe('closed');
  });
});

describe('buildRealtimeUrl', () => {
  it('derives ws(s) from the REST base URL and tidies the path', () => {
    expect(buildRealtimeUrl('http://0.0.0.0:8000//api/v1', '/ws/user')).toBe(
      'ws://0.0.0.0:8000/api/v1/ws/user',
    );
    expect(buildRealtimeUrl('https://api.example.com/api/v1/', '/ws/user')).toBe(
      'wss://api.example.com/api/v1/ws/user',
    );
  });

  it('prefers an explicit WebSocket base', () => {
    expect(
      buildRealtimeUrl('http://localhost:8000/api/v1', '/ws/user', 'wss://rt.example.com/api/v1'),
    ).toBe('wss://rt.example.com/api/v1/ws/user');
  });
});
