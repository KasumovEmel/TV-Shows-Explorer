import type { AccountControls, SessionAccess } from '~/domains/auth/features/session';


export interface AnalyticsPageProps extends SessionAccess {
  account: AccountControls;
}

export type AnalyticsTab = 'history' | 'reports' | 'flags';
