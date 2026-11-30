import { useState } from 'react';

import { changeLanguage } from './logic/tasks/changeLanguage';
import { useNotify } from '@/app/notifications';
import { languageNames, rememberLanguage, setLanguage, useTranslation } from '@/lib/localization';
import { runBlurTransition } from '@/lib/motion';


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
      const isApplied = await changeLanguage({
        language: next,
        apply: (language) => setLanguage({ language, transition: runBlurTransition }),
        remember: rememberLanguage,
      });
      if (!isApplied) {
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
