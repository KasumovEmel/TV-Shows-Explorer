import type { AccountControls } from '@/app/logic/auth';


export interface AnalyticsAccess {
  signal: AbortSignal;
  onSessionError: (error: unknown) => void;
}

export interface AnalyticsPageProps extends AnalyticsAccess {
  account: AccountControls;
}

export type AnalyticsTab = 'history' | 'reports';

export interface LoadAnalyticsPage {
  cursor: string | null;
  signal: AbortSignal;
}

export interface LoadAnalyticsEvents extends LoadAnalyticsPage {
  subjectId: string;
}
