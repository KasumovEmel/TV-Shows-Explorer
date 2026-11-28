import type { QueuedFavoriteChange } from '../types/FavoriteOperations';


export function createFavoriteQueue(signal?: AbortSignal) {
  const pending = new Set<string>();
  let last = Promise.resolve(false);

  return function enqueue({ id, run }: QueuedFavoriteChange) {
    if (!signal || signal.aborted || pending.has(id)) {
      return Promise.resolve(false);
    }
    pending.add(id);
    const result = last
      .then(() => (signal.aborted ? false : run(signal)))
      .finally(() => pending.delete(id));
    last = result.catch(() => false);

    return result;
  };
}
