import type { ListAnalyticsEvents200ItemsItem } from '~/api/generated/catalog.schemas';
import type { useTranslation } from '~/lib/localization';


export interface DescribeAnalyticsEventOptions {
  event: ListAnalyticsEvents200ItemsItem;
  t: ReturnType<typeof useTranslation>['t'];
}
