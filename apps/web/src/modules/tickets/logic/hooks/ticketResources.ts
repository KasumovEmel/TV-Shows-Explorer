import { useCallback, useEffect, useState } from 'react';

import { getTicketOptions, listUpcomingTickets } from '~/api/generated/catalog';
import { runAbortableRequest } from '~/lib/abortableRequest';
import type { TicketOptionsParams, TicketResourceParams } from '../types/TicketResource';
import type { SessionAccess } from '~/features/session';


function useTicketResource<T>({ signal, onSessionError, load }: TicketResourceParams<T>) {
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

export function useTicketOptions({ showId, ...access }: TicketOptionsParams) {
  const load = useCallback((signal: AbortSignal) => getTicketOptions(showId, { signal }), [showId]);

  const { data, isFailed, retry } = useTicketResource({ ...access, load });

  return { options: data, isFailed, retry };
}

function loadUpcomingTickets(signal: AbortSignal) {
  return listUpcomingTickets({ signal });
}

export function useUpcomingTicketList(access: SessionAccess) {
  const { data, setData, isFailed, retry } = useTicketResource({
    ...access,
    load: loadUpcomingTickets,
  });

  function discardTicket(id: string) {
    setData((current) => current && { items: current.items.filter((item) => item.id !== id) });
  }

  return { data, discardTicket, isFailed, retry };
}
