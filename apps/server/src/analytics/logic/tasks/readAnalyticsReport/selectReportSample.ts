import type { GetAnalyticsReportParams } from '../../../../generated/routes.schemas';
import type { RecordedAnalyticsEvent } from '../../../types';
import type { ReportSample, SelectReportSampleInput } from './types';


const eventTypes = {
  visits: 'app_opened',
  searches: 'search_started',
  favoritesAdded: 'favorite_changed',
  favoritesRemoved: 'favorite_changed',
  screenViews: 'page_viewed',
  genres: 'genre_filter_clicked',
  pagination: 'page_opened',
  duration: 'page_left',
  language: 'language_changed',
  theme: 'theme_changed',
  layout: 'card_layout_changed',
} satisfies Record<GetAnalyticsReportParams['metric'], RecordedAnalyticsEvent['type']>;

export function selectReportSample({
  event,
  metric,
}: SelectReportSampleInput): ReportSample | null {
  if (event.type !== eventTypes[metric]) {
    return null;
  }
  switch (event.type) {
    case 'app_opened':
      return {};
    case 'search_started':
    case 'page_opened':
      return { detail: event.params.method };
    case 'page_viewed':
      return { detail: event.params.screen };
    case 'genre_filter_clicked':
      return { detail: event.params.genre };
    case 'favorite_changed': {
      const action = metric === 'favoritesAdded' ? 'add' : 'remove';

      return event.params.action === action ? { detail: event.params.showId } : null;
    }
    case 'page_left':
      return event.params.reason === 'pagehide'
        ? { detail: event.params.screen, durationMs: event.params.sessionDurationMs }
        : null;
    case 'language_changed':
      return { detail: event.params.language };
    case 'theme_changed':
      return { detail: event.params.mode };
    case 'card_layout_changed':
      return { detail: event.params.layout };
    default:
      return null;
  }
}
