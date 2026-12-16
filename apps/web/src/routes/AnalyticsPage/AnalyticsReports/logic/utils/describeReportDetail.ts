import type { ReportDetailLabel, ReportGroupLabel } from '../types/ReportFields';


export function describeReportDetail({ metric, detail, t }: ReportDetailLabel) {
  if (metric === 'favoritesAdded' || metric === 'favoritesRemoved') {
    return t('analytics.reports.show', { id: detail });
  }
  if (metric === 'genres' && detail !== 'all' && detail !== 'other') {
    return t(`genres.${detail}`);
  }

  return t(`analytics.reports.details.${detail}`, { defaultValue: detail });
}

export function describeReportGroup({ metric, groupBy, t }: ReportGroupLabel) {
  return groupBy === 'detail'
    ? t(`analytics.reports.detailGroups.${metric}`)
    : t(`analytics.reports.groups.${groupBy}`);
}
