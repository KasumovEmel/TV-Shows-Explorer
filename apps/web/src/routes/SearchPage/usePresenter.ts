import { useEffect, useState } from 'react';

import { useSearchQuery } from './logic/hooks/useSearchQuery';
import { useSearchTransition } from './logic/hooks/useSearchTransition';
import { selectGenre } from './logic/tasks/selectGenre';
import { getAnalyticsGenre } from './logic/utils/getAnalyticsGenre';
import { EVENTS, useTrackAnalytics } from '~/lib/analytics';
import type { SearchFilter } from './logic/types/SearchTransition';
import type { SearchPageProps } from './types';
import type { Show } from '~/domains/catalog/types/Show';


export function usePresenter({ isRestored, favorites, account }: SearchPageProps) {
  const [filter, setFilter] = useState<SearchFilter>({
    page: 1,
    revision: 0,
  });
  const { track } = useTrackAnalytics();
  const { value, term, search, phase, finishEntrance, onChange, onSubmit, renew } =
    useSearchQuery();
  const isDocked = phase !== 'idle';
  const { introRef, inputRef, resultsRef } = useSearchTransition({ isDocked, finishEntrance });
  const criteria = { q: term, page: filter.page, genre: filter.genre };
  const { refresh } = favorites;

  useEffect(() => {
    if (isDocked) {
      refresh();
    }
  }, [isDocked, refresh]);

  function chooseGenre(value: string) {
    renew();
    const { genre, page } = selectGenre({ criteria, genre: value });
    const context = { genre: getAnalyticsGenre(value) };
    track({ event: EVENTS.genreFilterClicked, context });
    if (genre !== filter.genre) {
      track({ event: EVENTS.genreChanged, context });
    }
    setFilter({ genre, page, revision: filter.revision + 1 });
  }

  function cardProps(show: Show) {
    const isSaved = favorites.items?.some((item) => item.id === show.id) ?? false;

    return {
      show,
      isActionVisible: !!account.email,
      isSaved,
      isLoading: favorites.isLoading || (!favorites.items && !favorites.isFailed),
      isFailed: favorites.isFailed,
      onAction: () =>
        favorites.isFailed ? refresh() : favorites.setSaved({ show, isSaved: !isSaved }),
    };
  }

  return {
    cardProps,
    intro: { isRestored, introRef, field: { value, onChange, onSubmit, inputRef } },
    results: isDocked
      ? {
          search,
          isEntering: phase === 'entering',
          criteria,
          revision: filter.revision,
          selectGenre: chooseGenre,
        }
      : null,
    resultsRef,
    term,
  };
}
