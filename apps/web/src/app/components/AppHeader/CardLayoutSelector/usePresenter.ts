import { useCardLayout } from '@/app/logic/cardLayout';
import { EVENTS, useTrackAnalytics } from '@/lib/analytics';
import { useTranslation } from '@/lib/localization';
import type { CardLayoutSelectorProps } from './types';


export function usePresenter({ isAnalyticsPage }: CardLayoutSelectorProps) {
  const { t } = useTranslation();
  const { isPoster, toggle } = useCardLayout();
  const { track } = useTrackAnalytics();

  return {
    label: t(isAnalyticsPage ? 'analytics.cardGrid' : 'posterGrid'),
    isPoster,
    toggle: () => {
      toggle();
      track({ event: EVENTS.cardLayoutChanged, context: { layout: isPoster ? 'list' : 'grid' } });
    },
  };
}
