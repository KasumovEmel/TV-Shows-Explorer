import type { PropsWithChildren, ReactElement } from 'react';

import type { AnalyticsScreen } from '@/lib/analytics';


export interface PageLayoutProps extends PropsWithChildren {
  screen: AnalyticsScreen | null;
  search: ReactElement;
}
