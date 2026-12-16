import type { SessionAccess } from '~/domains/auth/features/session';


export interface AnalyticsHistoryProps extends SessionAccess {
  subjectId: string;
  name: string;
  refreshSubjects: () => void;
}
