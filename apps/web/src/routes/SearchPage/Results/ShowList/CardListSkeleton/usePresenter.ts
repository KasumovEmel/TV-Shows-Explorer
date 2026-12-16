import { pageSize } from '../../../constants';
import { useTranslation } from '~/lib/localization';


export function usePresenter() {
  const { t } = useTranslation();

  return { message: t('catalog.loading'), skeletonCount: pageSize };
}
