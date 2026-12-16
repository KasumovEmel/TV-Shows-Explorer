import type { SessionAccess } from '~/domains/auth/features/session';


export interface AnalyticsReportsProps extends SessionAccess {
  email: string;
}
