import type { PageLoadError } from '../../logic/types/AnalyticsPages';
import type { ActivitySubject } from '../../types';


export interface SelectSubjectProps {
  subjects: ActivitySubject[];
  selectedId?: string;
  select: (subjectId: string) => void;
  isLoading: boolean;
  isEmpty: boolean;
  isMoreAvailable: boolean;
  failure?: PageLoadError;
  more: () => boolean;
  retry: () => boolean;
}
