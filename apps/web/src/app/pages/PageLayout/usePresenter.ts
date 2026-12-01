import { useLayoutEffect, useRef } from 'react';

import { useTranslation } from '@/lib/localization';
import type { PageLayoutProps } from './types';


const titles = {
  search: 'search.label',
  login: 'auth.title',
  favorites: 'favorites.title',
} as const;

export function usePresenter(screen: PageLayoutProps['screen']) {
  const { t } = useTranslation();
  const previous = useRef(screen);

  useLayoutEffect(() => {
    if (!screen) {
      return;
    }
    document.title = t(titles[screen]) + ' — ' + t('brand');
    if (previous.current && previous.current !== screen) {
      document.getElementById(screen + '-heading')?.focus({ preventScroll: true });
    }
    previous.current = screen;
  }, [screen, t]);
}
