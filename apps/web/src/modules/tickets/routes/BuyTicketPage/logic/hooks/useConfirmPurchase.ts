import { useEffect, useRef, useState } from 'react';

import { useLocation } from 'wouter';

import { submitPurchase } from '../tasks/submitPurchase';
import { runAbortableRequest } from '~/lib/abortableRequest';
import { getHttpFailure } from '~/lib/http';
import { upcomingShowsPath } from '~/modules/tickets/navigation';
import type { TicketSelection } from '../../types';
import type {
  ConfirmPurchaseOptions,
  PurchaseAttempt,
  PurchasePhase,
} from '../types/ConfirmPurchaseOptions';
import type { AbortRequest } from '~/lib/abortableRequest';
import type { PageNavigationOptions } from '~/lib/navigation';


export function useConfirmPurchase({
  email,
  signal,
  onSessionError,
  onExpired,
  playArrival,
}: ConfirmPurchaseOptions) {
  const [, navigate] = useLocation();
  const [phase, setPhase] = useState<PurchasePhase>('idle');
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
    setPhase('confirming');
    abort.current = runAbortableRequest({
      parentSignal: signal,
      run: (requestSignal) =>
        submitPurchase({
          purchase: { ...selection, id },
          email,
          signal: requestSignal,
          onChecking: () => setPhase('checking'),
        }),
      onSuccess: ({ signal: requestSignal }) => void finishPurchase(requestSignal),
      onError: (error) => {
        abort.current = null;
        setPhase('idle');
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

  return { confirm, isPending: phase !== 'idle', isChecking: phase === 'checking' };
}
