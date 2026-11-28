import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';

import { languageNames, languageStorageKey } from '../constants';
import { getPreferredLanguage } from '../core/getPreferredLanguage';
import { setLanguage } from '../core/setLanguage';
import en from '../locales/en.json';
import { readStoredValue } from '@/lib/storage';


export async function initializeI18n() {
  await i18next.use(initReactI18next).init({
    lng: 'en',
    fallbackLng: 'en',
    supportedLngs: Object.keys(languageNames),
    resources: { en: { translation: en } },
    interpolation: { escapeValue: false },
  });
  const language = getPreferredLanguage({
    stored: readStoredValue(languageStorageKey),
    languages: navigator.languages.length ? navigator.languages : [navigator.language],
  });
  if (language !== 'en') {
    await setLanguage(language);
  }
}
