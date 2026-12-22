import { useLayoutEffect } from 'react';

import { useNotify } from '~/features/notifications';
import { useTranslation } from '~/lib/localization';
import type { SearchIntroProps } from './types';


export function usePresenter({ isRestored, field }: SearchIntroProps) {
  const { t } = useTranslation();
  const { inputRef } = field;
  const notify = useNotify();

  useLayoutEffect(() => {
    if (isRestored) {
      inputRef.current?.focus();
      notify({ kind: 'success' });
    }
  }, [isRestored, notify, inputRef]);

  return {
    label: t('search.label'),
    heading: t('catalog.heading'),
  };
}
