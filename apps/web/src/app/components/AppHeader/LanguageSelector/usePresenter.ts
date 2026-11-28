import { useState } from 'react';

import { changeLanguage } from './logic/tasks/changeLanguage';
import { useNotify } from '@/app/notifications';
import { languageNames, rememberLanguage, setLanguage, useTranslation } from '@/lib/localization';


export function usePresenter() {
  const { language, t } = useTranslation();
  const notify = useNotify();
  const [isPending, setIsPending] = useState(false);
  const isRussian = language === 'ru';
  const next = isRussian ? 'en' : 'ru';

  async function toggle() {
    if (isPending) {
      return;
    }
    setIsPending(true);
    try {
      if (
        !(await changeLanguage({ language: next, apply: setLanguage, remember: rememberLanguage }))
      ) {
        notify({ kind: 'error', messageKey: 'language.loadError' });
      }
    } catch {
      notify({ kind: 'error', messageKey: 'language.loadError' });
    } finally {
      setIsPending(false);
    }
  }

  return {
    isRussian,
    current: languageNames[isRussian ? 'ru' : 'en'],
    title: t('settings.language'),
    toggle: () => void toggle(),
    isPending,
    label: t('language.switch'),
  };
}
