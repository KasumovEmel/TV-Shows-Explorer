import { EVENTS, useTrackAnalytics } from '@/lib/analytics';
import { useTranslation } from '@/lib/localization';
import type { ListBoundaryProps } from './types';


// Figure spaces reserve the width of the translated counts during loading.
const pendingCounts = { shown: '\u2007', total: '\u2007\u2007' };

export function usePresenter({ isLoading, shown, total }: ListBoundaryProps) {
  const { t } = useTranslation();
  const { track } = useTrackAnalytics();
  const counts = isLoading ? pendingCounts : { shown, total };

  return {
    isLoading,
    source: t('catalog.source'),
    openSource: () => track({ event: EVENTS.catalogSourceOpened, context: { source: 'tvmaze' } }),
    hint: isLoading || shown < total ? t('catalog.more', counts) : null,
  };
}
