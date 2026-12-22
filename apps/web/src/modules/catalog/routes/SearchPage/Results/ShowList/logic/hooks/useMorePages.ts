import { useEffect, useRef, useState } from 'react';

import { loadPagesThrough } from '../tasks/loadPagesThrough';
import { searchShows } from '~/api/generated/catalog';
import { useRequestError } from '~/features/notifications';
import { runAbortableRequest } from '~/lib/abortableRequest';
import type { SearchResult } from '../../../logic/types/SearchResult';
import type { ShowListProps } from '../../types';
import type { AbortRequest } from '~/lib/abortableRequest';


export function useMorePages({ first, criteria, signal, isLoading }: ShowListProps) {
  const [extra, setExtra] = useState<SearchResult[]>([]);
  const [isFailed, setIsFailed] = useState(false);
  const cursor = useRef({ next: 2, target: 1 });
  const active = useRef<AbortRequest | null>(null);
  const onError = useRequestError();
  const total = isLoading ? 0 : (first?.totalAfterFilter ?? 0);
  const pages = first ? Math.ceil(total / first.pageSize) : 0;

  useEffect(() => () => active.current?.(), []);

  function load() {
    if (!signal || signal.aborted || active.current) {
      return;
    }
    setIsFailed(false);
    active.current = runAbortableRequest({
      parentSignal: signal,
      run: (signal) =>
        loadPagesThrough({
          criteria,
          signal,
          nextPage: cursor.current.next,
          totalPages: pages,
          getTarget: () => cursor.current.target,
          loadPage: ({ criteria, signal }) => searchShows(criteria, { signal }),
          append: (page) => {
            cursor.current.next = page.page + 1;
            setExtra((loaded) => [...loaded, page]);
          },
        }),
      onError: (error) => {
        if (cursor.current.target >= cursor.current.next) {
          setIsFailed(true);
          onError(error);
        }
      },
      onSettled: () => {
        active.current = null;
      },
    }).abort;
  }

  function open(page: number) {
    cursor.current.target = page;
    if (page < cursor.current.next) {
      setIsFailed(false);
    } else if (!isFailed) {
      load();
    }
  }

  const groups = first && !isLoading ? [first, ...extra] : [];

  return { groups, total, pages, open, isFailed, retry: load };
}
