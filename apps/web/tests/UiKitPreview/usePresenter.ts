import { useState } from 'react';

import { useTranslation } from '~/lib/localization';
import type { IconName } from '~/ui-kit/Icon';


const icons: IconName[] = [
  'more',
  'logout',
  'heart',
  'restore',
  'close',
  'search',
  'error',
  'warning',
  'success',
  'info',
  'sun',
  'sunMoon',
  'moon',
];

export function usePresenter() {
  const { t } = useTranslation();
  const [count, setCount] = useState(0);
  const [isSelected, setIsSelected] = useState(false);

  return {
    icons,
    count,
    isSelected,
    increment: () => setCount((current) => current + 1),
    reset: () => setCount(0),
    toggle: () => setIsSelected((current) => !current),
    all: t('catalog.all'),
    resetLabel: t('recovery.restore'),
    results: t('catalog.results'),
    countLabel: t('catalog.count', { count }),
  };
}
