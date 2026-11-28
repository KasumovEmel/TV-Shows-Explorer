import { useCallback } from 'react';

import { useNotify } from './useNotify';
import { getHttpFailure } from '@/lib/http';


export function useRequestError() {
  const notify = useNotify();

  return useCallback(
    (error: unknown) => {
      const failure = getHttpFailure(error);
      if (failure?.isCanceled) {
        return;
      }
      if (failure?.status === 429) {
        notify({ kind: 'warning', messageKey: 'notification.warning.rateLimit' });

        return;
      }
      notify({ kind: 'error', messageKey: 'notification.error.requestFailed' });
    },
    [notify],
  );
}
