# API & Security Guidelines

## Networking Layer (`src/lib/axios.ts`)

All HTTP traffic passes through the centralized `apiClient` instance:

- **Base URL & Timeout:** Configured from validated environment variables (`envConfig`).
- **Endpoint Constants:** Define all routes in `src/constants/api.constants.ts`.
- **Request Interceptor:** Attaches `Authorization: Bearer <token>` only when an in-memory token exists in `tokenService`.
- **Response Interceptor & Single-Flight Refresh:**
  - When a request receives `401 Unauthorized` (excluding login/refresh/register endpoints and already-retried requests), the interceptor enters a single-flight refresh flow.
  - Concurrent `401` requests are queued and resolved once the single refresh request succeeds, then automatically retried.
  - If refresh fails, in-memory tokens are cleared and `onSessionExpiredCallback` triggers a clean logout + notification.
- **Error Normalization:** Every error is converted via `normalizeApiError` (`src/utils/error.utils.ts`) into a typed `ApiError`. Internal `5xx` details are replaced with safe user-facing messages.

## TanStack Query Conventions

- Define query key factories per feature (e.g., `projectKeys` in `src/features/example/hooks/useProjects.ts`).
- Global `QueryCache` and `MutationCache` handlers in `src/lib/query-client.ts` automatically display toast notifications unless `meta: { suppressErrorToast: true }` is specified (e.g., for inline form errors).

## Backend-Dependent Security Requirements

When connecting this frontend to a real backend, ensure the server enforces:

1. **HttpOnly Cookies (`VITE_AUTH_STRATEGY=cookie`, recommended):**
   - Set access/refresh tokens in `HttpOnly; Secure; SameSite=Lax` (or `Strict`) cookies so XSS cannot read tokens.
   - Never store sensitive JWTs or refresh tokens in `localStorage`.
2. **CORS Configuration:**
   - Restrict `Access-Control-Allow-Origin` to explicit trusted origins (never `*` when `withCredentials: true`).
   - Enable `Access-Control-Allow-Credentials: true`.
3. **CSRF Protection:**
   - When using cookie-based authentication, enforce CSRF protection (e.g., double-submit CSRF token header or `SameSite=Lax/Strict` + `Origin`/`Referer` verification on state-changing requests).
4. **Content Security Policy (CSP):**
   - Serve strict CSP headers from your CDN/edge server (`default-src 'self'`, disallow inline scripts).
