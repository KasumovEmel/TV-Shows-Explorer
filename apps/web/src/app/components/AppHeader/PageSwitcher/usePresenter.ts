import { EVENTS, useTrackAnalytics } from '@/lib/analytics';
import { useTranslation } from '@/lib/localization';
import type { PageSwitcherProps } from './types';


export function usePresenter({ isFavoritesPage, count }: PageSwitcherProps) {
  const { t } = useTranslation();
  const { track } = useTrackAnalytics();

  return {
    current: isFavoritesPage ? ('page' as const) : undefined,
    label: count === undefined ? t('favorites.title') : t('favorites.withCount', { count }),
    count,
    onClick: () => track({ event: EVENTS.favoritesClicked, context: {} }),
  };
}
