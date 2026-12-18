import type { KeyboardEvent } from 'react';

import { useSearchParams } from 'wouter';

import { useTranslation } from '~/lib/localization';
import type { AnalyticsTab } from './types';


const tabIds: AnalyticsTab[] = ['history', 'reports', 'flags'];

export function usePresenter() {
  const { t } = useTranslation();
  const [params, setParams] = useSearchParams();
  const tab = tabIds.find((id) => id === params.get('tab')) ?? 'history';

  function selectTab(next: AnalyticsTab) {
    if (next !== tab) {
      setParams((previous) => {
        const search = new URLSearchParams(previous);
        if (next === 'history') {
          search.delete('tab');
        } else {
          search.set('tab', next);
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
    const current = tabIds.indexOf(tab);
    const offset = key === 'ArrowLeft' ? -1 : 1;
    const nextIndex = (current + offset + tabIds.length) % tabIds.length;
    const edge = key === 'Home' ? 0 : tabIds.length - 1;
    const index = key === 'Home' || key === 'End' ? edge : nextIndex;
    const next = tabIds[index];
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
