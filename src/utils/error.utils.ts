import { isAxiosError } from 'axios';

import { HTTP_STATUS } from '@/constants/api.constants';
import type { ApiError, FieldErrorMap } from '@/types/api.types';

/** Inner object of the SafeRoad error envelope `{ error: { code, message, details, requestId } }`. */
interface BackendErrorPayload {
  message?: unknown;
  code?: unknown;
  details?: unknown;
  requestId?: unknown;
  /** Legacy top-level field-error map, still accepted. */
  errors?: unknown;
}

function extractErrorPayload(data: unknown): BackendErrorPayload {
  if (typeof data !== 'object' || data === null) {
    return {};
  }
  const record = data as Record<string, unknown>;
  const nested = record.error;
  if (typeof nested === 'object' && nested !== null) {
    return nested;
  }
  return record;
}

/**
 * Converts backend validation details (`[{ field: 'body.email', message }]`) into a field map
 * keyed by the last path segment (`email`).
 */
function parseValidationDetails(details: unknown): FieldErrorMap | undefined {
  if (!Array.isArray(details)) {
    return undefined;
  }
  const normalized: FieldErrorMap = {};
  for (const item of details) {
    if (typeof item !== 'object' || item === null) {
      continue;
    }
    const { field, message } = item as { field?: unknown; message?: unknown };
    if (typeof field !== 'string' || typeof message !== 'string') {
      continue;
    }
    const key = field.split('.').pop() ?? field;
    (normalized[key] ??= []).push(message);
  }
  return Object.keys(normalized).length > 0 ? normalized : undefined;
}

const DEFAULT_ERROR_MESSAGES: Record<number, string> = {
  [HTTP_STATUS.BAD_REQUEST]: 'The request could not be processed. Please review your input.',
  [HTTP_STATUS.UNAUTHORIZED]: 'Your session has expired. Please sign in again.',
  [HTTP_STATUS.FORBIDDEN]: 'You do not have permission to perform this action.',
  [HTTP_STATUS.NOT_FOUND]: 'The requested resource could not be found.',
  [HTTP_STATUS.UNPROCESSABLE_ENTITY]: 'Validation failed. Please check the highlighted fields.',
  [HTTP_STATUS.TOO_MANY_REQUESTS]: 'Too many requests. Please wait a moment and try again.',
  [HTTP_STATUS.INTERNAL_SERVER_ERROR]: 'A server error occurred. Please try again shortly.',
};

export class AppApiError extends Error implements ApiError {
  override readonly name = 'ApiError' as const;
  readonly status: number;
  readonly code: string;
  readonly fieldErrors?: FieldErrorMap;
  readonly requestId?: string;
  readonly isNetworkError: boolean;

  constructor(params: {
    message: string;
    status: number;
    code: string;
    fieldErrors?: FieldErrorMap;
    requestId?: string;
    isNetworkError?: boolean;
  }) {
    super(params.message);
    this.status = params.status;
    this.code = params.code;
    this.fieldErrors = params.fieldErrors;
    this.requestId = params.requestId;
    this.isNetworkError = params.isNetworkError ?? false;
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof AppApiError || (error instanceof Error && error.name === 'ApiError');
}

function parseFieldErrors(rawErrors: unknown): FieldErrorMap | undefined {
  if (typeof rawErrors !== 'object' || rawErrors === null || Array.isArray(rawErrors)) {
    return undefined;
  }

  const normalized: FieldErrorMap = {};
  for (const [key, value] of Object.entries(rawErrors)) {
    if (Array.isArray(value)) {
      const messages = value.filter((item): item is string => typeof item === 'string');
      if (messages.length > 0) {
        normalized[key] = messages;
      }
    } else if (typeof value === 'string') {
      normalized[key] = [value];
    }
  }

  return Object.keys(normalized).length > 0 ? normalized : undefined;
}

export function createApiError(params: {
  message: string;
  status: number;
  code: string;
  fieldErrors?: FieldErrorMap;
  requestId?: string;
  isNetworkError?: boolean;
}): AppApiError {
  return new AppApiError(params);
}

/**
 * Converts unknown thrown errors (Axios, network, runtime) into a safe, normalized ApiError.
 * Avoids exposing internal stack traces or raw backend internals on 5xx errors.
 */
export function normalizeApiError(error: unknown): ApiError {
  if (isApiError(error)) {
    return error;
  }

  if (isAxiosError(error)) {
    if (!error.response) {
      const isTimeout = error.code === 'ECONNABORTED';
      return createApiError({
        message: isTimeout
          ? 'The request timed out. Please check your connection and retry.'
          : 'Unable to reach the server. Please verify your network connection.',
        status: 0,
        code: isTimeout ? 'REQUEST_TIMEOUT' : 'NETWORK_ERROR',
        isNetworkError: true,
      });
    }

    const status = error.response.status;
    const payload = extractErrorPayload(error.response.data);
    const isServerError = status >= 500;

    const rawMessage = typeof payload.message === 'string' ? payload.message.trim() : '';
    const safeMessage = isServerError
      ? (DEFAULT_ERROR_MESSAGES[HTTP_STATUS.INTERNAL_SERVER_ERROR] ??
        'A server error occurred. Please try again shortly.')
      : rawMessage || DEFAULT_ERROR_MESSAGES[status] || 'An unexpected error occurred.';

    return createApiError({
      message: safeMessage,
      status,
      code: typeof payload.code === 'string' ? payload.code : `HTTP_${status}`,
      fieldErrors: parseValidationDetails(payload.details) ?? parseFieldErrors(payload.errors),
      requestId: typeof payload.requestId === 'string' ? payload.requestId : undefined,
      isNetworkError: false,
    });
  }

  if (error instanceof Error) {
    return createApiError({
      message: 'An unexpected application error occurred.',
      status: 0,
      code: 'UNKNOWN_ERROR',
      isNetworkError: false,
    });
  }

  return createApiError({
    message: 'An unexpected error occurred.',
    status: 0,
    code: 'UNKNOWN_ERROR',
    isNetworkError: false,
  });
}

export function getSafeErrorMessage(error: unknown): string {
  return normalizeApiError(error).message;
}
