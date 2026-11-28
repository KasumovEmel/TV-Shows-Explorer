import { useTranslation } from '@/lib/localization';
import { behavior } from '@/styles/tokens';


export function usePresenter() {
  const { t } = useTranslation();

  return { message: t('catalog.loading'), skeletonCount: behavior.pageSize };
}
