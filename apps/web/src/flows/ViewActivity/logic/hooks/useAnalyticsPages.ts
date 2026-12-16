import { useCallback, useEffect, useRef, useState } from 'react';

import { runAbortableRequest } from '~/lib/abortableRequest';
import { getHttpFailure } from '~/lib/http';
import type {
  AnalyticsPageData,
  PageLoadError,
  UseAnalyticsPagesOptions,
} from '../types/AnalyticsPages';
import type { AbortRequest } from '~/lib/abortableRequest';


export function useAnalyticsPages<T extends AnalyticsPageData>({
  signal: parentSignal,
  load,
  onError,
  isKnownMissing,
}: UseAnalyticsPagesOptions<T>) {
  const [data, setData] = useState<T>();
  const [failure, setFailure] = useState<PageLoadError>();
  const [isLoading, setIsLoading] = useState(true);
  const active = useRef<AbortRequest | null>(null);

  const cancel = useCallback(() => {
    active.current?.();
    active.current = null;
  }, []);

  const read = useCallback(
    (cursor: string | null) => {
      if (parentSignal.aborted || active.current) {
        return false;
      }
      setIsLoading(true);
      setFailure(undefined);
      active.current = runAbortableRequest({
        parentSignal,
        run: (signal) => load({ cursor, signal }),
        onSuccess: ({ data: result }) =>
          setData((previous) =>
            cursor && previous
              ? { ...result, items: [...previous.items, ...result.items] }
              : result,
          ),
        onError: (error) => {
          const status = getHttpFailure(error)?.status;
          setFailure({ status, cursor });
          if (!(isKnownMissing && status === 404 && cursor === null)) {
            onError(error);
          }
        },
        onSettled: () => {
          active.current = null;
          setIsLoading(false);
        },
      }).abort;

      return true;
    },
    [parentSignal, load, onError, isKnownMissing],
  );

  useEffect(() => {
    read(null);

    return cancel;
  }, [read, cancel]);

  function reload() {
    cancel();
    read(null);
  }

  return {
    data,
    failure,
    isLoading,
    reload,
    retry: () => (failure ? read(failure.cursor) : false),
    more: () => (data?.nextCursor ? read(data.nextCursor) : false),
  };
}
