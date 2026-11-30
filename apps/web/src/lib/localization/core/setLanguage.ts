import i18next from 'i18next';

import type { SetLanguageOptions } from '../types';


export async function setLanguage({
  language,
  transition = (update) => update(),
}: SetLanguageOptions) {
  if (language === 'ru' && !i18next.hasResourceBundle('ru', 'translation')) {
    try {
      const { default: ru } = await import(/* webpackChunkName: "locale-ru" */ '../locales/ru');
      i18next.addResourceBundle('ru', 'translation', ru);
    } catch {
      return false;
    }
  }
  await transition(async () => {
    await i18next.changeLanguage(language);
    document.documentElement.lang = language;
  });

  return true;
}
