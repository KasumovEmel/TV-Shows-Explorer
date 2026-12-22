import { useState } from 'react';

import { isReducedMotionPreferred } from '~/lib/motion';
import type { FavoriteRemovalParams, RemovingRow } from '../types/FavoriteRemoval';
import type { PageFavorites } from '~/modules/catalog/features/favorites';
import type { Show } from '~/modules/catalog/types/Show';


const pending = new WeakMap<HTMLElement, Promise<void>>();

function animateFavoriteRemoval({ button, update }: FavoriteRemovalParams) {
  const row = button.closest('li');
  const list = row?.parentElement;
  if (!row || !list) {
    return update();
  }

  // Wait for earlier removals on this list even if their animations failed.
  const previous = pending.get(list);

  const remove = async () => {
    if (previous) {
      await Promise.allSettled([previous]);
    }
    if (!row.isConnected || !row.getAnimations || document.hidden || isReducedMotionPreferred()) {
      return update();
    }
    row.style.setProperty('--favorite-height', row.getBoundingClientRect().height + 'px');
    row.dataset.removing = '';
    try {
      // CSS keeps the final frame visible until React commits the confirmed removal.
      await Promise.allSettled(row.getAnimations().map((motion) => motion.finished));
      update();
    } catch (error) {
      delete row.dataset.removing;
      row.style.removeProperty('--favorite-height');
      throw error;
    }
  };

  const current = remove();
  pending.set(list, current);

  return current;
}

export function useRemovalRows({ items, setSaved }: PageFavorites) {
  const [removing, setRemoving] = useState<RemovingRow[]>([]);
  const rows = items?.slice() ?? [];
  // Keep each departing row before its original neighbours until its animation finishes.
  for (const { show, following } of removing) {
    if (rows.some((row) => row.id === show.id)) {
      continue;
    }
    const next = rows.findIndex((row) => following.has(row.id));
    rows.splice(next === -1 ? rows.length : next, 0, show);
  }

  function remove(show: Show) {
    return async (button: HTMLButtonElement) => {
      const index = rows.findIndex((row) => row.id === show.id);
      const following = new Set(rows.slice(index + 1).map((row) => row.id));
      setRemoving((current) => [...current, { show, following }]);

      const finish = () =>
        setRemoving((current) => current.filter((row) => row.show.id !== show.id));

      if ((await setSaved({ show, isSaved: false })) === 'saved') {
        await animateFavoriteRemoval({ button, update: finish });
      } else {
        finish();
      }
    };
  }

  return { rows, remove };
}
