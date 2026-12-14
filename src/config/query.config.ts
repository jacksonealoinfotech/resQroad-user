import type { DefaultOptions } from '@tanstack/react-query';

import { HTTP_STATUS } from '@/constants/api.constants';
import { isApiError } from '@/utils/error.utils';

export const QUERY_STALE_TIME_MS = 1000 * 60 * 2; // 2 minutes
export const QUERY_GC_TIME_MS = 1000 * 60 * 10; // 10 minutes
export const QUERY_RETRY_COUNT = 2;

export const queryDefaultOptions: DefaultOptions = {
  queries: {
    staleTime: QUERY_STALE_TIME_MS,
    gcTime: QUERY_GC_TIME_MS,
    retry: (failureCount, error) => {
      if (isApiError(error)) {
        if (
          error.status === HTTP_STATUS.UNAUTHORIZED ||
          error.status === HTTP_STATUS.FORBIDDEN ||
          error.status === HTTP_STATUS.NOT_FOUND
        ) {
          return false;
        }
      }
      return failureCount < QUERY_RETRY_COUNT;
    },
    refetchOnWindowFocus: false,
    refetchOnReconnect: true,
  },
  mutations: {
    retry: false,
  },
};
