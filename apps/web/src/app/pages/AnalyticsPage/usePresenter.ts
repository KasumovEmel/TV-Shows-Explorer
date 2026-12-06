import type { KeyboardEvent } from 'react';

import { useSearchParams } from 'wouter';

import { useTranslation } from '@/lib/localization';
import type { AnalyticsTab } from './types';


const tabIds = ['history', 'reports'] as const;

export function usePresenter() {
  const { t } = useTranslation();
  const [params, setParams] = useSearchParams();
  const tab = params.get('tab') === 'reports' ? 'reports' : 'history';

  function selectTab(next: AnalyticsTab) {
    if (next !== tab) {
      setParams((previous) => {
        const search = new URLSearchParams(previous);
        if (next === 'reports') {
          search.set('tab', next);
        } else {
          search.delete('tab');
        }

        return search;
      });
    }
  }

  function onTabKeyDown(event: KeyboardEvent) {
    const { key } = event;
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(key)) {
      return;
    }
    event.preventDefault();
    const isReports = key === 'End' || (key !== 'Home' && tab === 'history');
    const next = isReports ? 'reports' : 'history';
    document.getElementById(`analytics-tab-${next}`)?.focus();
    selectTab(next);
  }

  return {
    title: t('analytics.title'),
    tabsLabel: t('analytics.reports.tabsLabel'),
    tab,
    tabs: tabIds.map((id) => ({
      id,
      label: t(`analytics.reports.tabs.${id}`),
      isSelected: tab === id,
      select: () => selectTab(id),
    })),
    onTabKeyDown,
  };
}
