import { useCardLayout } from '~/features/cardLayout';
import { EVENTS, useTrackAnalytics } from '~/lib/analytics';
import { useTranslation } from '~/lib/localization';
import type { SelectSubjectProps } from './types';


export function usePresenter({
  subjects,
  selectedId,
  select,
  isLoading,
  isEmpty,
  isMoreAvailable,
  failure,
  more,
  retry,
}: SelectSubjectProps) {
  const { t } = useTranslation();
  const { isPoster } = useCardLayout();
  const { track } = useTrackAnalytics();

  function choose(subjectId: string) {
    if (subjectId === selectedId) {
      return;
    }
    track({
      event: EVENTS.analyticsHistorySelected,
      context: { group: subjectId === 'guests' ? 'guests' : 'profile' },
    });
    select(subjectId);
  }

  function recordPage(isStarted: boolean) {
    if (isStarted) {
      track({ event: EVENTS.analyticsPageRequested, context: { area: 'subjects' } });
    }
  }

  return {
    subjectsTitle: t('analytics.subjects'),
    cards: subjects.map(({ subjectId, title, eventCount }) => ({
      subjectId,
      title,
      summary: t('analytics.eventCount', { count: eventCount }),
      isSelected: subjectId === selectedId,
      select: () => choose(subjectId),
    })),
    isPoster,
    status: {
      isLoading,
      isFailed: !!failure,
      isMoreAvailable,
      loadingLabel: t('analytics.loadingSubjects'),
      errorLabel: t(failure?.cursor ? 'analytics.moreSubjectsError' : 'analytics.subjectsError'),
      retryLabel: t('analytics.retrySubjects'),
      moreLabel: t('analytics.moreSubjects'),
      more: () => recordPage(more()),
      retry: () => recordPage(retry() && !!failure?.cursor),
    },
    emptyLabel: isEmpty ? t('analytics.noProfiles') : null,
  };
}
