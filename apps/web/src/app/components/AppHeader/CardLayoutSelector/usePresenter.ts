import { useCardLayout } from '@/app/logic/cardLayout';
import { useTranslation } from '@/lib/localization';


export function usePresenter() {
  const { t } = useTranslation();
  const { isPoster, toggle } = useCardLayout();

  return { label: t('posterGrid'), isPoster, toggle };
}
