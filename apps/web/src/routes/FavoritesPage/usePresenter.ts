import { useEffect } from 'react';

import { useRemovalRows } from './logic/hooks/useRemovalRows';
import { useTranslation } from '~/lib/localization';
import type { FavoritesPageProps } from './types';


export function usePresenter({ favorites }: FavoritesPageProps) {
  const { t } = useTranslation();
  const { items, isFailed, count, refresh } = favorites;

  useEffect(refresh, [refresh]);

  const { rows, remove } = useRemovalRows(favorites);
  const message = isFailed ? 'favorites.failed' : 'favorites.loading';

  return {
    title: t('favorites.title'),
    headingLabel: count === undefined ? undefined : t('favorites.withCount', { count }),
    count,
    rows: rows.map((show) => ({ show, onAction: remove(show) })),
    isFailed,
    retry: refresh,
    label: t('catalog.retry'),
    message: t(items && !isFailed ? 'favorites.empty' : message),
  };
}
