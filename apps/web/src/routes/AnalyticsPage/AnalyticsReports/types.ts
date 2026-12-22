import type { SessionAccess } from '~/features/session';


export interface AnalyticsReportsProps extends SessionAccess {
  email: string;
}
