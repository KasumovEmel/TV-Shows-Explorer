import { useState } from 'react';

import { useAnalyticsPages } from '../../logic/hooks/useAnalyticsPages';
import { loadAnalyticsSubjects } from '../../logic/tasks/loadAnalyticsSubjects';
import { useCardLayout } from '@/app/logic/cardLayout';
import { EVENTS, useTrackAnalytics } from '@/lib/analytics';
import { useTranslation } from '@/lib/localization';
import type { AnalyticsAccess } from '../../types';


export function usePresenter({ signal, onSessionError }: AnalyticsAccess) {
  const { t } = useTranslation();
  const { isPoster } = useCardLayout();
  const { track } = useTrackAnalytics();
  const [selectedId, setSelectedId] = useState<string>();
  const { data, failure, isLoading, reload, retry, more } = useAnalyticsPages({
    signal,
    load: loadAnalyticsSubjects,
    onError: onSessionError,
  });
  const guestsTitle = t('analytics.guests');
  const subjects =
    data?.items.map(({ subjectId, label, email, eventCount }) => ({
      subjectId,
      title: email || t('analytics.profile', { label }),
      summary: t('analytics.eventCount', { count: eventCount }),
    })) ?? [];
  const cards = [
    {
      subjectId: 'guests',
      title: guestsTitle,
      summary: t('analytics.eventCount', { count: data?.guests.eventCount ?? 0 }),
    },
    ...subjects,
  ].map((card) => ({
    ...card,
    isSelected: card.subjectId === selectedId,
    select: () => {
      if (card.subjectId !== selectedId) {
        track({
          event: EVENTS.analyticsHistorySelected,
          context: { group: card.subjectId === 'guests' ? 'guests' : 'profile' },
        });
        setSelectedId(card.subjectId);
      }
    },
  }));
  const selected = cards.find((card) => card.isSelected);

  function recordPage(isStarted: boolean) {
    if (isStarted) {
      track({ event: EVENTS.analyticsPageRequested, context: { area: 'subjects' } });
    }
  }

  return {
    subjectsTitle: t('analytics.subjects'),
    historyPrompt: t('analytics.pickSubject'),
    cards,
    selected,
    isPoster,
    status: {
      isLoading,
      isFailed: !!failure,
      isMoreAvailable: !!data?.nextCursor,
      loadingLabel: t('analytics.loadingSubjects'),
      errorLabel: t(failure?.cursor ? 'analytics.moreSubjectsError' : 'analytics.subjectsError'),
      retryLabel: t('analytics.retrySubjects'),
      moreLabel: t('analytics.moreSubjects'),
      more: () => recordPage(more()),
      retry: () => recordPage(retry() && !!failure?.cursor),
    },
    emptyLabel: data && !subjects.length ? t('analytics.noProfiles') : null,
    refreshSubjects: () => {
      setSelectedId(undefined);
      reload();
    },
  };
}
