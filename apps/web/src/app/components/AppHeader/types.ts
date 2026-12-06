import type { AccountControls } from '@/app/logic/auth';


export interface AppHeaderProps {
  isAnalyticsPage?: boolean;
  isFavoritesPage?: boolean;
  account: AccountControls;
  isLoginPage?: boolean;
  count?: number;
}
