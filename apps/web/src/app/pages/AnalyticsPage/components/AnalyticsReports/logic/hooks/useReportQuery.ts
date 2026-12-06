import { useEffect, useState } from 'react';

import { loadAnalyticsReport } from '../tasks/loadAnalyticsReport';
import { runAbortableRequest } from '@/lib/abortableRequest';
import type { ReportQueryOptions, ReportResponse } from '../../types';


export function useReportQuery({ query, signal, onSessionError }: ReportQueryOptions) {
  const [response, setResponse] = useState<ReportResponse>();
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!query) {
      return;
    }

    return runAbortableRequest({
      parentSignal: signal,
      run: (signal) => loadAnalyticsReport({ query, signal }),
      onSuccess: ({ data }) => setResponse({ query, data }),
      onError: (error) => {
        setResponse({ query, isFailed: true });
        onSessionError(error);
      },
    }).abort;
  }, [query, signal, onSessionError, attempt]);

  const result = response?.query === query ? response : undefined;

  return {
    data: result?.data,
    isFailed: !!result?.isFailed,
    isLoading: !!query && !result,
    retry: () => {
      setResponse(undefined);
      setAttempt((previous) => previous + 1);
    },
  };
}
