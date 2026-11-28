import { useTranslation as useI18next } from 'react-i18next';


export function useTranslation() {
  const { t, i18n } = useI18next();

  return { t, language: i18n.resolvedLanguage };
}
