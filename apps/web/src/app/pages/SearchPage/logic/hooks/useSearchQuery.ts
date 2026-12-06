import { useCallback, useEffect, useRef, useState } from 'react';

import { isAnalyticsSearchVisible } from '@/app/logic/analytics';
import { useAbortScope } from '@/lib/abortableRequest';
import { EVENTS, useTrackAnalytics } from '@/lib/analytics';
import { behavior } from '@/styles/tokens';
import type { SearchPhase } from '../types/SearchTransition';
import type { SearchStartMethod } from '@/lib/analytics';


export function useSearchQuery() {
  const [value, setValue] = useState('');
  const [signal, setSignal] = useState<AbortSignal>();
  const [phase, setPhase] = useState<SearchPhase>('idle');
  const isStarted = useRef(false);
  const { getSignal, renew, abort } = useAbortScope();
  const { track } = useTrackAnalytics();

  const finishEntrance = useCallback(() => {
    setPhase((current) => (current === 'entering' ? 'docked' : current));
  }, []);

  const term = value.trim();

  const startSearch = useCallback(
    (method: SearchStartMethod) => {
      if (!isStarted.current) {
        isStarted.current = true;
        setSignal(getSignal());
        setPhase((current) => (current === 'idle' ? 'entering' : current));
        if (isAnalyticsSearchVisible()) {
          const query = Array.from(term).slice(0, 200).join('');
          track({ event: EVENTS.searchStarted, context: { method, query } });
        }
      }
    },
    [getSignal, term, track],
  );

  useEffect(() => {
    if (!term) {
      return;
    }
    const timer = window.setTimeout(() => startSearch('debounce'), behavior.debounceMs);

    return () => window.clearTimeout(timer);
  }, [term, startSearch]);

  function onChange(nextValue: string) {
    if (nextValue.trim() !== term) {
      isStarted.current = false;
      abort();
      setSignal(undefined);
    }
    if (!nextValue.trim()) {
      setPhase('idle');
    }
    setValue(nextValue.trim() ? nextValue : '');
  }

  return {
    value,
    term,
    search: signal ? { query: term, signal } : null,
    renew: () => setSignal(renew()),
    phase,
    finishEntrance,
    onChange,
    onSubmit: () => {
      if (term) {
        startSearch('enter');
      }
    },
  };
}
