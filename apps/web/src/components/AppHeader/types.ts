import type { AccountControls } from '~/domains/auth/features/session';


export interface AppHeaderProps {
  isAnalyticsPage?: boolean;
  isFavoritesPage?: boolean;
  account: AccountControls;
  isLoginPage?: boolean;
  count?: number;
}
