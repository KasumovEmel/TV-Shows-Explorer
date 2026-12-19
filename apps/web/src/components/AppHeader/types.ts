import type { Ref } from 'react';

import type { AccountControls } from '~/domains/auth/features/session';


export interface AppHeaderProps {
  isDividerVisible?: boolean;
  isAnalyticsPage?: boolean;
  isFavoritesPage?: boolean;
  account: AccountControls;
  contentHeadingId: string;
  isLoginPage?: boolean;
  count?: number;
  ticketLinkRef?: Ref<HTMLAnchorElement>;
}
