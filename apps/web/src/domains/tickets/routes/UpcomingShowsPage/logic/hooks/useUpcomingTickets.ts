import { useLayoutEffect, useRef, useState } from 'react';

import { listUpcomingTickets, removeTicket } from '~/api/generated/catalog';
import { useTicketResource } from '~/domains/tickets/features/ticketResource';
import { runAbortableRequest, useAbortScope } from '~/lib/abortableRequest';
import type { TicketRemoval } from '../../types';
import type { TicketAccess } from '~/domains/tickets/features/ticketResource';


function load(signal: AbortSignal) {
  return listUpcomingTickets({ signal });
}

export function useUpcomingTickets({ signal, onSessionError }: TicketAccess) {
  const { data, setData, isFailed, retry } = useTicketResource({ signal, onSessionError, load });
  const { getSignal } = useAbortScope();
  const [removingIds, setRemovingIds] = useState<string[]>([]);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const focusTarget = useRef<TicketRemoval | null>(null);

  useLayoutEffect(() => {
    const target = focusTarget.current;
    if (target && !removingIds.includes(target.id)) {
      focusTarget.current = null;
      if (target.button.isConnected && document.activeElement === headingRef.current) {
        target.button.focus({ preventScroll: true });
      }
    }
  }, [removingIds]);

  function remove(ticket: TicketRemoval) {
    const { id } = ticket;
    if (signal.aborted || removingIds.includes(id)) {
      return;
    }
    focusTarget.current = ticket;
    headingRef.current?.focus({ preventScroll: true });
    setRemovingIds((current) => [...current, id]);
    runAbortableRequest({
      parentSignal: AbortSignal.any([signal, getSignal()]),
      run: (requestSignal) => removeTicket(id, { signal: requestSignal }),
      onSuccess: () => {
        setData((current) => current && { items: current.items.filter((item) => item.id !== id) });
      },
      onError: onSessionError,
      onSettled: () => setRemovingIds((current) => current.filter((item) => item !== id)),
    });
  }

  return { data, isFailed, retry, headingRef, removingIds, remove };
}
