import { useCallback, useEffect, useEffectEvent, useRef, useState } from 'react';

import { useRoute } from 'wouter';

import { countFavorites } from '../tasks/countFavorites';
import { listFavorites } from '../tasks/listFavorites';
import { runAbortableRequest } from '@/lib/abortableRequest';
import type {
  FavoriteAccess,
  FavoriteSnapshot,
  UpdateFavorites,
} from '../types/FavoriteOperations';
import type { AbortRequest } from '@/lib/abortableRequest';


export function useFavoriteList({ signal, onError }: FavoriteAccess) {
  const [isFavoritesPage] = useRoute('/favorites');
  const needsInitialCount = useEffectEvent(() => !isFavoritesPage);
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
      onSuccess: ({ data }) => setSnapshot(data),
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
    if (signal && needsInitialCount()) {
      return runAbortableRequest({
        parentSignal: signal,
        run: countFavorites,
        onSuccess: ({ data: count }) => setSnapshot((current) => current ?? count),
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

  return {
    items: Array.isArray(snapshot) ? snapshot : undefined,
    count: Array.isArray(snapshot) ? snapshot.length : snapshot,
    isLoading,
    isFailed,
    refresh,
    commit,
  };
}
