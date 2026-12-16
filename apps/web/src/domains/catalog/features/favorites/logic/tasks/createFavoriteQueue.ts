import type { QueuedFavoriteChange } from '../types/FavoriteOperations';


export function createFavoriteQueue(signal?: AbortSignal) {
  const pending = new Set<string>();
  let last: Promise<boolean> | undefined;

  return function enqueue({ id, run }: QueuedFavoriteChange) {
    if (!signal || signal.aborted || pending.has(id)) {
      return Promise.resolve(false);
    }
    pending.add(id);
    const previous = last;

    const execute = async () => {
      try {
        await previous;
      } catch {
        // The previous caller owns its error. Later changes can still run.
      }
      try {
        return signal.aborted ? false : await run(signal);
      } finally {
        pending.delete(id);
      }
    };

    last = execute();

    return last;
  };
}
