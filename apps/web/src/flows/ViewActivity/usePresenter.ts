import { useState } from 'react';

import { useAnalyticsPages } from './logic/hooks/useAnalyticsPages';
import { loadAnalyticsSubjects } from './logic/tasks/loadAnalyticsSubjects';
import { useTranslation } from '~/lib/localization';
import type { ActivitySubject } from './types';
import type { SessionAccess } from '~/domains/auth/features/session';


export function usePresenter({ signal, onSessionError }: SessionAccess) {
  const { t } = useTranslation();
  const [selectedId, setSelectedId] = useState<string>();
  const { data, failure, isLoading, reload, retry, more } = useAnalyticsPages({
    signal,
    load: loadAnalyticsSubjects,
    onError: onSessionError,
  });
  const profiles = data?.items ?? [];
  const subjects: ActivitySubject[] = [
    {
      subjectId: 'guests',
      title: t('analytics.guests'),
      eventCount: data?.guests.eventCount ?? 0,
    },
    ...profiles.map(({ subjectId, label, email, eventCount }) => ({
      subjectId,
      title: email || t('analytics.profile', { label }),
      eventCount,
    })),
  ];

  function refreshSubjects() {
    setSelectedId(undefined);
    reload();
  }

  return {
    subjectsTitle: t('analytics.subjects'),
    selection: {
      subjects,
      selectedId,
      select: setSelectedId,
      isLoading,
      isEmpty: !!data && !profiles.length,
      isMoreAvailable: !!data?.nextCursor,
      failure,
      more,
      retry,
    },
    selected: subjects.find(({ subjectId }) => subjectId === selectedId),
    historyPrompt: t('analytics.pickSubject'),
    refreshSubjects,
  };
}
