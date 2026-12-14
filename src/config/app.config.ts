import { envConfig } from '@/config/env.config';
import { PORTAL } from '@/config/portal.config';

export const appConfig = {
  name: envConfig.VITE_APP_NAME ?? PORTAL.appName,
  portal: PORTAL,
  version: envConfig.VITE_APP_VERSION,
  environment: envConfig.VITE_APP_ENV,
  isDev: envConfig.VITE_APP_ENV === 'development',
  isProd: envConfig.VITE_APP_ENV === 'production',
  api: {
    baseUrl: envConfig.VITE_API_BASE_URL,
    wsBaseUrl: envConfig.VITE_API_WS_URL,
    timeoutMs: envConfig.VITE_API_TIMEOUT_MS,
  },
  auth: {
    strategy: envConfig.VITE_AUTH_STRATEGY,
  },
  features: {
    enableDevtools: envConfig.VITE_ENABLE_DEVTOOLS,
  },
} as const;
