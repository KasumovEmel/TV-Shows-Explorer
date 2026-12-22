import { useState } from 'react';

import { useAnalyticsPages } from './logic/hooks/useAnalyticsPages';
import { listAnalyticsSubjects } from '~/api/generated/catalog';
import { useTranslation } from '~/lib/localization';
import type { LoadAnalyticsPage } from './logic/types/AnalyticsPages';
import type { ActivitySubject } from './types';
import type { SessionAccess } from '~/features/session';


function loadAnalyticsSubjects({ cursor, signal }: LoadAnalyticsPage) {
  return listAnalyticsSubjects({ cursor: cursor ?? undefined }, { signal });
}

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
      select: (subjectId: string) => setSelectedId(subjectId),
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
