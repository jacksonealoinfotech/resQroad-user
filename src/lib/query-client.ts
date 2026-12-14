import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query';

import { queryDefaultOptions } from '@/config/query.config';
import { HTTP_STATUS } from '@/constants/api.constants';
import { notify } from '@/services/notification.service';
import { getSafeErrorMessage, isApiError } from '@/utils/error.utils';

function handleGlobalQueryError(error: unknown, suppressUnauthorizedToast = false): void {
  if (suppressUnauthorizedToast && isApiError(error) && error.status === HTTP_STATUS.UNAUTHORIZED) {
    return;
  }
  notify.error(getSafeErrorMessage(error));
}

export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: queryDefaultOptions,
    queryCache: new QueryCache({
      onError: (error, query) => {
        if (query.meta?.suppressErrorToast) {
          return;
        }
        handleGlobalQueryError(error, true);
      },
    }),
    mutationCache: new MutationCache({
      onError: (error, _variables, _context, mutation) => {
        if (mutation.meta?.suppressErrorToast) {
          return;
        }
        handleGlobalQueryError(error, false);
      },
    }),
  });
}

export const queryClient = createQueryClient();

declare module '@tanstack/react-query' {
  interface Register {
    queryMeta: {
      suppressErrorToast?: boolean;
    };
    mutationMeta: {
      suppressErrorToast?: boolean;
    };
  }
}
