import { useTranslation } from '@/lib/localization';


export function usePresenter() {
  const { t } = useTranslation();

  return { name: t('brand') };
}
