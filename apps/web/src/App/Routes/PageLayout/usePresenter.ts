import { useEffect, useLayoutEffect, useRef } from 'react';

import { visitAnalyticsScreen } from '~/features/tracking';
import { useTranslation } from '~/lib/localization';
import type { PageLayoutProps } from './types';


const titles = {
  search: 'search.label',
  login: 'auth.title',
  favorites: 'favorites.title',
  analytics: 'analytics.title',
  'buy-ticket': 'tickets.purchaseTitle',
  'upcoming-shows': 'tickets.upcoming',
} as const;

export function usePresenter(screen: PageLayoutProps['screen']) {
  const { t } = useTranslation();
  const previous = useRef<PageLayoutProps['screen']>(null);

  useEffect(() => {
    visitAnalyticsScreen(screen === 'buy-ticket' || screen === 'upcoming-shows' ? null : screen);
  }, [screen]);

  useLayoutEffect(() => {
    if (!screen) {
      return;
    }
    document.title = t(titles[screen]) + ' — ' + t('brand');
    if (
      previous.current !== screen &&
      (previous.current ||
        screen === 'analytics' ||
        screen === 'upcoming-shows' ||
        screen === 'buy-ticket')
    ) {
      document.getElementById(screen + '-heading')?.focus({ preventScroll: true });
    }
    previous.current = screen;
  }, [screen, t]);
}
