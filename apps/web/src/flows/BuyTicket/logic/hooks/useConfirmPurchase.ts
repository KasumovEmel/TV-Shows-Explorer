import { useEffect, useRef, useState } from 'react';

import { useLocation } from 'wouter';

import { purchaseTicket } from '~/api/generated/catalog';
import { upcomingShowsPath } from '~/domains/tickets/navigation';
import { runAbortableRequest } from '~/lib/abortableRequest';
import { getHttpFailure } from '~/lib/http';
import type { TicketSelection } from '../../types';
import type { ConfirmPurchaseOptions, PurchaseAttempt } from '../types/ConfirmPurchaseOptions';
import type { AbortRequest } from '~/lib/abortableRequest';
import type { PageNavigationOptions } from '~/lib/navigation';


export function useConfirmPurchase({
  signal,
  onSessionError,
  onExpired,
  playArrival,
}: ConfirmPurchaseOptions) {
  const [, navigate] = useLocation();
  const [isPending, setIsPending] = useState(false);
  const attempt = useRef<PurchaseAttempt | null>(null);
  const abort = useRef<AbortRequest | null>(null);

  useEffect(() => () => abort.current?.(), []);

  function confirm(selection: TicketSelection) {
    if (abort.current || signal.aborted) {
      return;
    }

    const key = JSON.stringify(selection);
    if (attempt.current?.key !== key) {
      attempt.current = { key, id: crypto.randomUUID() };
    }
    const { id } = attempt.current;
    setIsPending(true);
    abort.current = runAbortableRequest({
      parentSignal: signal,
      run: (requestSignal) => purchaseTicket({ ...selection, id }, { signal: requestSignal }),
      onSuccess: ({ signal: requestSignal }) => void finishPurchase(requestSignal),
      onError: (error) => {
        abort.current = null;
        setIsPending(false);
        onSessionError(error);
        if (getHttpFailure(error)?.status === 400) {
          onExpired();
        }
      },
    }).abort;
  }

  async function finishPurchase(requestSignal: AbortSignal) {
    await playArrival(requestSignal);
    if (!requestSignal.aborted) {
      const options: PageNavigationOptions = { replace: true, transition: false };
      navigate(upcomingShowsPath, options);
    }
  }

  return { confirm, isPending };
}
