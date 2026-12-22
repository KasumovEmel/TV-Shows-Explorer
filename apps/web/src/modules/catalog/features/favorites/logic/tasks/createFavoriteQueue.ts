import type { FavoriteChangeResult } from '../../types';
import type { QueuedFavoriteChange } from '../types/FavoriteOperations';


export function createFavoriteQueue(signal?: AbortSignal) {
  const pending = new Set<string>();
  let last: Promise<FavoriteChangeResult> | undefined;

  return function enqueue({ id, run }: QueuedFavoriteChange): Promise<FavoriteChangeResult> {
    if (!signal || signal.aborted) {
      return Promise.resolve('cancelled');
    }
    if (pending.has(id)) {
      return Promise.resolve('duplicate');
    }
    pending.add(id);
    const previous = last;

    const execute = async (): Promise<FavoriteChangeResult> => {
      try {
        await previous;
      } catch {
        // The previous caller owns its error. Later changes can still run.
      }
      try {
        if (signal.aborted) {
          return 'cancelled';
        }
        if (await run(signal)) {
          return 'saved';
        }

        return signal.aborted ? 'cancelled' : 'failed';
      } finally {
        pending.delete(id);
      }
    };

    last = execute();

    return last;
  };
}
