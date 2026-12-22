import { useMemo } from 'react';

import { changeFavorite } from '../tasks/changeFavorite';
import { createFavoriteQueue } from '../tasks/createFavoriteQueue';
import { useNotify } from '~/features/notifications';
import { runAbortableRequest } from '~/lib/abortableRequest';
import type { SaveSelection } from '../../types';
import type { FavoriteChanges } from '../types/FavoriteOperations';


export function useFavoriteChanges({ commit, signal, onError }: FavoriteChanges) {
  const enqueue = useMemo(() => createFavoriteQueue(signal), [signal]);
  const notify = useNotify();

  return function setSaved({ show, isSaved }: SaveSelection) {
    return enqueue({
      id: show.id,
      run: (parentSignal) =>
        runAbortableRequest({
          parentSignal,
          run: (signal) => changeFavorite({ show, isSaved, signal }),
          onSuccess: ({ data: update }) => {
            commit(update);
            notify({
              kind: 'success',
              messageKey: isSaved ? 'favorites.added' : 'favorites.removed',
              show: { id: show.id, originalTitle: show.originalTitle },
            });
          },
          onError,
        }).finished,
    });
  };
}
