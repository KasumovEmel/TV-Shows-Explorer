import { useCallback } from 'react';

import { useTicketResource } from './useTicketResource';
import { getTicketOptions } from '~/api/generated/catalog';
import type { TicketOptionsParams } from '../../types';


export function useTicketOptions({ showId, ...access }: TicketOptionsParams) {
  const load = useCallback((signal: AbortSignal) => getTicketOptions(showId, { signal }), [showId]);

  const { data, isFailed, retry } = useTicketResource({ ...access, load });

  return { options: data, isFailed, retry };
}
