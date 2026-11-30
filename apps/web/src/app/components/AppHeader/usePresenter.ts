import { useLocation } from 'wouter';

import { useTranslation } from '@/lib/localization';


export function usePresenter() {
  const { t } = useTranslation();
  const [path] = useLocation();

  return { path, login: t('auth.login') };
}
