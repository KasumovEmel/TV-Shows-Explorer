import { useTranslation } from '~/lib/localization';
import type { GenreChipProps } from './types';


export function usePresenter({ value }: GenreChipProps) {
  const { t } = useTranslation();
  const label = value ? t('genres.' + value, { defaultValue: value }) : t('catalog.all');

  return { label };
}
