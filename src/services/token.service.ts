import { appConfig } from '@/config/app.config';
import type { TokenPair } from '@/types/auth.types';

/**
 * In-memory token manager.
 *
 * Security notes:
 * - Sensitive access/refresh tokens are NEVER persisted to localStorage or sessionStorage,
 *   which are readable by any XSS payload.
 * - When `VITE_AUTH_STRATEGY=cookie` (recommended), the backend manages HttpOnly, Secure,
 *   SameSite cookies automatically via `withCredentials: true`.
 * - When `VITE_AUTH_STRATEGY=bearer`, the short-lived access token lives strictly in JS memory
 *   and is silently rotated via an HttpOnly refresh cookie or re-authenticated on reload.
 */
type TokenListener = (accessToken: string | null) => void;

class TokenService {
  private accessToken: string | null = null;
  private expiresAt: number | null = null;
  private listeners = new Set<TokenListener>();

  /** Notified whenever the stored access token value changes (set, rotated or cleared). */
  subscribe(listener: TokenListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private update(accessToken: string | null, expiresAt: number | null): void {
    const changed = accessToken !== this.accessToken;
    this.accessToken = accessToken;
    this.expiresAt = expiresAt;
    if (changed) {
      for (const listener of this.listeners) {
        listener(accessToken);
      }
    }
  }

  getStrategy(): 'cookie' | 'bearer' {
    return appConfig.auth.strategy;
  }

  getAccessToken(): string | null {
    if (this.expiresAt && Date.now() >= this.expiresAt) {
      this.clearTokens();
      return null;
    }
    return this.accessToken;
  }

  setTokens(tokens?: TokenPair): void {
    if (!tokens) {
      return;
    }
    this.update(tokens.accessToken, tokens.expiresAt ?? null);
  }

  clearTokens(): void {
    this.update(null, null);
  }
}

export const tokenService = new TokenService();
