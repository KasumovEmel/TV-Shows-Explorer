import { useCallback } from 'react';

import { useAnalyticsPages } from '../logic/hooks/useAnalyticsPages';
import { describeAnalyticsEvent } from './describeAnalyticsEvent';
import { listAnalyticsEvents } from '~/api/generated/catalog';
import { EVENTS, useTrackAnalytics } from '~/lib/analytics';
import { useTranslation } from '~/lib/localization';
import type { LoadAnalyticsPage } from '../logic/types/AnalyticsPages';
import type { AnalyticsHistoryProps } from './types';


export function usePresenter({ subjectId, name, signal, onSessionError }: AnalyticsHistoryProps) {
  const { t, language } = useTranslation();
  const { track } = useTrackAnalytics();

  const load = useCallback(
    ({ cursor, signal }: LoadAnalyticsPage) =>
      listAnalyticsEvents(subjectId, { cursor: cursor ?? undefined }, { signal }),
    [subjectId],
  );

  const { data, isLoading, failure, more, retry } = useAnalyticsPages({
    signal,
    load,
    onError: onSessionError,
    isKnownMissing: true,
  });
  const isMissing = failure?.status === 404 && failure.cursor === null;
  const formatter = new Intl.DateTimeFormat(language, { dateStyle: 'medium', timeStyle: 'medium' });

  function recordPage(isStarted: boolean) {
    if (isStarted) {
      track({ event: EVENTS.analyticsPageRequested, context: { area: 'events' } });
    }
  }

  return {
    title: t('analytics.activity', { name }),
    events: data?.items.map((event) => ({
      id: event.eventId,
      dateTime: new Date(event.occurredAt).toISOString(),
      time: formatter.format(event.occurredAt),
      description: describeAnalyticsEvent({ event, t }),
    })),
    isMissing,
    missingLabel: t('analytics.historyMissing'),
    refreshLabel: t('analytics.refreshSubjects'),
    emptyLabel: data && !data.items.length ? t('analytics.historyEmpty') : null,
    status: {
      isLoading,
      isFailed: !!failure,
      isMoreAvailable: !!data?.nextCursor,
      loadingLabel: t('analytics.loadingEvents'),
      errorLabel: t(failure?.cursor ? 'analytics.moreEventsError' : 'analytics.eventsError'),
      retryLabel: t('analytics.retryEvents'),
      moreLabel: t('analytics.moreEvents'),
      more: () => recordPage(more()),
      retry: () => recordPage(retry() && !!failure?.cursor),
    },
  };
}
