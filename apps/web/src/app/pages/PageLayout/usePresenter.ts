import { useEffect, useLayoutEffect, useRef } from 'react';

import { visitAnalyticsScreen } from '@/app/logic/analytics';
import { useTranslation } from '@/lib/localization';
import type { PageLayoutProps } from './types';


const titles = {
  search: 'search.label',
  login: 'auth.title',
  favorites: 'favorites.title',
  analytics: 'analytics.title',
} as const;

export function usePresenter(screen: PageLayoutProps['screen']) {
  const { t } = useTranslation();
  const previous = useRef<PageLayoutProps['screen']>(null);

  useEffect(() => {
    visitAnalyticsScreen(screen);
  }, [screen]);

  useLayoutEffect(() => {
    if (!screen) {
      return;
    }
    document.title = t(titles[screen]) + ' — ' + t('brand');
    if (previous.current !== screen && (previous.current || screen === 'analytics')) {
      document.getElementById(screen + '-heading')?.focus({ preventScroll: true });
    }
    previous.current = screen;
  }, [screen, t]);
}
