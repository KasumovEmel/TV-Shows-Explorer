import { useTranslation } from '@/lib/localization';
import type { PageSwitcherProps } from './types';


export function usePresenter({ isFavoritesPage, count }: PageSwitcherProps) {
  const { t } = useTranslation();

  return {
    current: isFavoritesPage ? ('page' as const) : undefined,
    label: count === undefined ? t('favorites.title') : t('favorites.withCount', { count }),
    count,
  };
}
