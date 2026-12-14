# SafeRoad AI – User & Responder App

The public web app for **SafeRoad AI – Intelligent Accident Detection and Emergency Alert System**. It is used by:

- **USER** accounts, which register publicly. The backend always assigns the USER role, and the form has no role field.
- **EMERGENCY_RESPONDER** accounts, which apply through the responder registration form and stay **PENDING** until an administrator approves them.

`ADMIN` accounts are refused here and use the `resQroad-admin` console.

## Current scope (Module 0: Authentication & Authorization)

| Route                 | Page                                                                                                                            |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `/login`              | Sign-in, with redirects by role and approval state                                                                              |
| `/register`           | USER registration (full name, email, phone, password, confirmation)                                                             |
| `/register/responder` | Responder application (adds organization/hospital, designation and optional address). Shows an "approval required" confirmation |
| `/application-status` | Pending or rejected responders: shows status, re-checks it, and allows sign-out                                                 |
| `/app`                | USER landing page (placeholder)                                                                                                 |
| `/responder`          | Approved responder landing page (placeholder)                                                                                   |
| `/403`, `/404`        | Access denied and not found                                                                                                     |

Server validation errors (`422`) are shown on their form fields. A duplicate email (`409 EMAIL_ALREADY_REGISTERED`) is shown on the email field.

## Authentication model

- The **access token** (15 min JWT) is kept in memory only and is never written to storage.
- The **refresh token** is an HttpOnly cookie set by the backend (`saferoad_refresh_user`, path `/api/v1/auth`). JavaScript cannot read it.
- Every auth call sends `X-SafeRoad-Client: user`. It works as the CSRF defence and tells the backend which app is signing in, so a role that belongs to the other app gets `403 PORTAL_ACCESS_DENIED`.
- Expired access tokens are refreshed once (single-flight) by the Axios interceptor. If the refresh fails, the session is cleared and the user is returned to sign-in.
- Route guards (`src/app/router/ProtectedRoute.tsx`) only keep the UI consistent. **The backend enforces every permission.**
- `src/config/portal.config.ts` is the only file that differs between `resQroad-admin` and `resQroad-user`. Keep everything else in sync.

## Commands

| Command                | Purpose                                                                    |
| ---------------------- | -------------------------------------------------------------------------- |
| `npm ci`               | Install dependencies                                                       |
| `npm run dev`          | Dev server on http://localhost:5174                                        |
| `npm run type-check`   | TypeScript (strict)                                                        |
| `npm run lint`         | Oxlint + ESLint                                                            |
| `npm run format:check` | Prettier                                                                   |
| `npm test`             | Vitest unit/component/integration tests (MSW mocks the API; UI tests only) |
| `npm run build`        | Type-check and production build                                            |
| `npm run test:e2e`     | Playwright (needs `npx playwright install` first)                          |

## Environment

Copy `.env.example` to `.env`. **Never put secrets in `VITE_*` variables**, because they are embedded in the bundle.

| Variable                                                   | Default                        | Notes                            |
| ---------------------------------------------------------- | ------------------------------ | -------------------------------- |
| `VITE_API_BASE_URL`                                        | `http://localhost:8000/api/v1` | SafeRoad backend                 |
| `VITE_API_TIMEOUT_MS`                                      | `15000`                        |                                  |
| `VITE_AUTH_STRATEGY`                                       | `cookie`                       | Required by the SafeRoad backend |
| `VITE_APP_NAME`                                            | from portal config             | Optional display override        |
| `VITE_APP_ENV`, `VITE_APP_VERSION`, `VITE_ENABLE_DEVTOOLS` |                                |                                  |

The backend's `ALLOWED_CORS_ORIGINS` must include `http://localhost:5174`.

## Prerequisites

Node.js >= 22, npm >= 10, and a running `resQroad-backend` (see its README).

## Further reading

The `docs/` folder still describes the generic starter template that this app was built from. The SafeRoad auth contract is documented in `resQroad-backend/docs/modules/auth.md`.
# resQroad-user
