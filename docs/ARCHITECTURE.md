# Architecture Guide

## Overview

This starter uses a **feature-based modular architecture** layered over shared application infrastructure. Business logic stays encapsulated within `src/features/<domain>`, while cross-cutting concerns live in `src/app`, `src/lib`, `src/services`, `src/stores`, and `src/components`.

## Dependency Direction

```text
app (providers, router)
  ├── layouts (MainLayout, AuthLayout, DashboardLayout, MinimalLayout)
  └── features/<domain> (pages, components, hooks, api, schemas, types)
        └── shared (components, hooks, stores, services, lib, utils, constants, config, types)
```

Rules:

1. **Shared modules (`components/`, `layouts/`, `lib/`, `utils/`) must never import from `features/`.**
2. **Layouts remain feature-agnostic.** Navigation items and logout callbacks are injected via configuration or app-level shells (`src/app/router/index.tsx`).
3. **UI components never perform raw network calls.** All HTTP calls go through `src/features/*/api` and `src/lib/axios.ts`.

## Design System & Theming

Design tokens are defined once in `src/styles/variables.css` and overridden for dark mode in `src/styles/theme.css`.

- Tailwind CSS v4 maps these variables via `@theme` in `src/styles/globals.css`.
- `ThemeProvider` (`src/app/providers/ThemeProvider.tsx`) synchronizes the resolved light/dark mode with both the DOM (`data-theme` + `.dark` class) and Ant Design's `ConfigProvider` (`defaultAlgorithm` / `darkAlgorithm` + token overrides).

## Performance Strategy

- **Route-based code splitting:** Every route page is loaded via `React.lazy` in `src/app/router/routes.ts`.
- **Vendor chunking:** `vite.config.ts` splits `react-dom`/`react-router`, `antd`, `recharts`, and data libraries into stable vendor chunks.
- **Query caching:** TanStack Query caches server responses (`staleTime: 2m`, `gcTime: 10m`) and avoids redundant refetches on window focus.
- **Bundle analysis:** Run `npm run analyze` to inspect chunk composition in `stats.html`.
- **Virtualization:** `DataTable` passes Ant Design Table props cleanly, allowing `virtual` and fixed `scroll.y` to be enabled for large datasets.
