import { useEffect, useState } from 'react';

import { runAbortableRequest } from '~/lib/abortableRequest';
import type { TicketResourceParams } from '../../types';


export function useTicketResource<T>({ signal, onSessionError, load }: TicketResourceParams<T>) {
  const [data, setData] = useState<T>();
  const [isFailed, setIsFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(
    () =>
      runAbortableRequest({
        parentSignal: signal,
        run: load,
        onSuccess: ({ data: result }) => setData(result),
        onError: (error) => {
          setIsFailed(true);
          onSessionError(error);
        },
      }).abort,
    [signal, load, onSessionError, attempt],
  );

  function retry() {
    setData(undefined);
    setIsFailed(false);
    setAttempt((value) => value + 1);
  }

  return { data, setData, isFailed, retry };
}
