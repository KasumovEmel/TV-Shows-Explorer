import { useLayoutEffect, useRef } from 'react';

import { useTranslation } from '~/lib/localization';


export function usePresenter() {
  const { t } = useTranslation();
  const heading = useRef<HTMLHeadingElement>(null);

  useLayoutEffect(() => {
    heading.current?.focus();
  }, []);

  return {
    heading,
    title: t('recovery.title'),
    description: t('recovery.description'),
    action: t('recovery.restore'),
  };
}
