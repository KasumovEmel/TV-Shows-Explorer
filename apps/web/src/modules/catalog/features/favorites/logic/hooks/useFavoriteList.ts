import { useCallback, useEffect, useEffectEvent, useMemo, useRef, useState } from 'react';

import { countFavorites, listFavorites } from '~/api/generated/catalog';
import { runAbortableRequest } from '~/lib/abortableRequest';
import type { UseFavoritesOptions } from '../../types';
import type { FavoriteSnapshot, UpdateFavorites } from '../types/FavoriteOperations';
import type { AbortRequest } from '~/lib/abortableRequest';


export function useFavoriteList({ signal, onError, isInitialCountNeeded }: UseFavoritesOptions) {
  const shouldLoadCount = useEffectEvent(() => isInitialCountNeeded);
  const [snapshot, setSnapshot] = useState<FavoriteSnapshot>();
  const [isLoading, setIsLoading] = useState(false);
  const [isFailed, setIsFailed] = useState(false);
  const abortList = useRef<AbortRequest | null>(null);
  const [previous, setPrevious] = useState(signal);
  if (previous !== signal) {
    setPrevious(signal);
    setSnapshot(undefined);
    setIsLoading(false);
    setIsFailed(false);
  }

  const refresh = useCallback(() => {
    if (!signal || signal.aborted || abortList.current) {
      return;
    }
    setIsLoading(true);
    setIsFailed(false);
    abortList.current = runAbortableRequest({
      parentSignal: signal,
      run: (signal) => listFavorites({ signal }),
      onSuccess: ({ data }) => setSnapshot(data.items),
      onError: (error) => {
        setIsFailed(true);
        onError(error);
      },
      onSettled: () => {
        abortList.current = null;
        setIsLoading(false);
      },
    }).abort;
  }, [onError, signal]);

  useEffect(() => {
    return () => {
      abortList.current?.();
      abortList.current = null;
    };
  }, [signal]);

  useEffect(() => {
    if (signal && shouldLoadCount()) {
      return runAbortableRequest({
        parentSignal: signal,
        run: (signal) => countFavorites({ signal }),
        onSuccess: ({ data: { count } }) => setSnapshot((current) => current ?? count),
        onError,
      }).abort;
    }
  }, [onError, signal]);

  const commit = useCallback((update: UpdateFavorites) => {
    abortList.current?.();
    abortList.current = null;
    setSnapshot((current) => update(Array.isArray(current) ? current : []));
    setIsLoading(false);
    setIsFailed(false);
  }, []);

  const items = useMemo(
    () => (Array.isArray(snapshot) ? Object.freeze([...snapshot]) : undefined),
    [snapshot],
  );

  return {
    items,
    count: Array.isArray(snapshot) ? snapshot.length : snapshot,
    isLoading,
    isFailed,
    refresh,
    commit,
  };
}
