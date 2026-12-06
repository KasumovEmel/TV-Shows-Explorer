import type { LoadAnalyticsPage } from '../../types';


export interface AnalyticsPageData {
  items: unknown[];
  nextCursor: string | null;
}

export interface PageLoadError {
  status?: number;
  cursor: string | null;
}

export interface UseAnalyticsPagesOptions<T> {
  signal: AbortSignal;
  load: (options: LoadAnalyticsPage) => Promise<T>;
  onError: (error: unknown) => void;
  isKnownMissing?: boolean;
}
