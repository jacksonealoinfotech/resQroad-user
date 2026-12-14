import { z } from 'zod';

const booleanStringSchema = z
  .enum(['true', 'false'])
  .optional()
  .transform((val) => val === 'true');

const envSchema = z.object({
  VITE_APP_NAME: z.string().min(1).optional(),
  VITE_APP_VERSION: z.string().min(1).default('1.0.0'),
  VITE_APP_ENV: z.enum(['development', 'staging', 'production', 'test']).default('development'),
  VITE_API_BASE_URL: z
    .url('VITE_API_BASE_URL must be a valid URL')
    .default('http://localhost:8000/api/v1'),
  /** Optional explicit WebSocket base (e.g. wss://api.example.com/api/v1); derived otherwise. */
  VITE_API_WS_URL: z.url('VITE_API_WS_URL must be a valid URL').optional(),
  VITE_API_TIMEOUT_MS: z.coerce.number().int().positive().max(120000).default(15000),
  VITE_AUTH_STRATEGY: z.enum(['cookie', 'bearer']).default('cookie'),
  VITE_ENABLE_DEVTOOLS: booleanStringSchema,
});

export type AppEnv = z.infer<typeof envSchema>;

function parseEnv(): AppEnv {
  const env: Record<string, string | undefined> = import.meta.env;
  const rawEnv = {
    VITE_APP_NAME: env.VITE_APP_NAME || undefined,
    VITE_APP_VERSION: env.VITE_APP_VERSION || undefined,
    VITE_APP_ENV: env.VITE_APP_ENV || undefined,
    VITE_API_BASE_URL: env.VITE_API_BASE_URL || undefined,
    VITE_API_WS_URL: env.VITE_API_WS_URL || undefined,
    VITE_API_TIMEOUT_MS: env.VITE_API_TIMEOUT_MS || undefined,
    VITE_AUTH_STRATEGY: env.VITE_AUTH_STRATEGY || undefined,
    VITE_ENABLE_DEVTOOLS: env.VITE_ENABLE_DEVTOOLS || undefined,
  };

  const result = envSchema.safeParse(rawEnv);

  if (!result.success) {
    const formattedErrors = result.error.issues
      .map((issue) => `  - ${issue.path.join('.')}: ${issue.message}`)
      .join('\n');
    throw new Error(`Invalid environment configuration:\n${formattedErrors}`);
  }

  return result.data;
}

export const envConfig = parseEnv();
