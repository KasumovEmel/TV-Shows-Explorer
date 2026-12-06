import type { GetAnalyticsReportParams } from '@/api/generated/catalog.schemas';


export const reportDefaults = {
  metric: 'searches',
  period: 'week',
  groupBy: 'day',
  audience: 'all',
} satisfies GetAnalyticsReportParams;

export const presets: readonly GetAnalyticsReportParams[] = [
  { ...reportDefaults, metric: 'visits' },
  { ...reportDefaults, groupBy: 'audience' },
  { ...reportDefaults, metric: 'favoritesAdded', groupBy: 'detail' },
];

const screens = ['search', 'login', 'favorites', 'analytics'];

export const reportFilters: Partial<Record<GetAnalyticsReportParams['metric'], readonly string[]>> =
  {
    searches: ['enter', 'debounce'],
    screenViews: screens,
    duration: screens,
    pagination: ['number', 'scroll'],
    language: ['en', 'ru'],
    theme: ['system', 'light', 'dark'],
    layout: ['list', 'grid'],
  };
