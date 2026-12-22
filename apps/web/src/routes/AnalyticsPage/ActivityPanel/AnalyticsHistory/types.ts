import type { SessionAccess } from '~/features/session';


export interface AnalyticsHistoryProps extends SessionAccess {
  subjectId: string;
  name: string;
  refreshSubjects: () => void;
}
