import { isReducedMotionPreferred } from '~/lib/motion';
import type { FavoriteRemovalParams } from '../types/FavoriteRemoval';


const pending = new WeakMap<HTMLElement, Promise<void>>();

export function animateFavoriteRemoval({ button, update }: FavoriteRemovalParams) {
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
