import { useState } from 'react';
import type { ChangeEvent } from 'react';

import { reportFilters } from '../../reportOptions';
import { isReportBreakdownAllowed } from '../tasks/isReportBreakdownAllowed';
import { createReportSelect } from '../utils/createReportSelect';
import { describeReportDetail, describeReportGroup } from '../utils/describeReportDetail';
import {
  GetAnalyticsReportAudience,
  GetAnalyticsReportGroupBy,
  GetAnalyticsReportMetric,
  GetAnalyticsReportPeriod,
} from '~/api/generated/catalog.schemas';
import { useTranslation } from '~/lib/localization';
import type { ReportFieldsOptions } from '../types/ReportFields';


export function useReportFields({ query, update }: ReportFieldsOptions) {
  const { t } = useTranslation();
  const [today] = useState(() => new Date().toISOString().slice(0, 10));
  const { metric, period, groupBy, audience, detail, from, to } = query;
  const groups = Object.values(GetAnalyticsReportGroupBy).filter((groupBy) =>
    isReportBreakdownAllowed({ metric, groupBy }),
  );
  const genres = metric === 'genres' ? Object.keys(t('genres', { returnObjects: true })) : [];
  const filterValues = metric === 'genres' ? ['all', ...genres, 'other'] : reportFilters[metric];
  const fields = [
    createReportSelect({
      id: 'report-metric',
      label: t('analytics.reports.fields.metric'),
      values: Object.values(GetAnalyticsReportMetric),
      value: metric,
      describe: (value) => t(`analytics.reports.metrics.${value}`),
      select: (metric) =>
        update({
          metric,
          detail: undefined,
          groupBy: isReportBreakdownAllowed({ metric, groupBy }) ? groupBy : 'day',
        }),
    }),
    createReportSelect({
      id: 'report-period',
      label: t('analytics.reports.fields.period'),
      values: Object.values(GetAnalyticsReportPeriod),
      value: period,
      describe: (value) => t(`analytics.reports.periods.${value}`),
      select: (period) => update({ period, from: undefined, to: undefined }),
    }),
    createReportSelect({
      id: 'report-group',
      label: t('analytics.reports.fields.group'),
      values: groups,
      value: groupBy,
      describe: (groupBy) => describeReportGroup({ metric, groupBy, t }),
      select: (groupBy) => update({ groupBy }),
    }),
    createReportSelect({
      id: 'report-audience',
      label: t('analytics.reports.fields.audience'),
      values: Object.values(GetAnalyticsReportAudience),
      value: audience,
      describe: (value) => t(`analytics.reports.audiences.${value}`),
      select: (audience) => update({ audience }),
    }),
  ];
  if (filterValues) {
    fields.push(
      createReportSelect({
        id: 'report-detail',
        label: t(`analytics.reports.filters.${metric}`),
        values: ['', ...filterValues],
        value: detail ?? '',
        describe: (value) =>
          value ? describeReportDetail({ metric, detail: value, t }) : t('analytics.reports.any'),
        select: (detail) => update({ detail: detail || undefined }),
      }),
    );
  }

  return {
    fields,
    today,
    custom:
      period === 'custom'
        ? [
            {
              id: 'report-from',
              label: t('analytics.reports.fields.from'),
              value: from ?? '',
              onChange: (event: ChangeEvent<HTMLInputElement>) =>
                update({ from: event.currentTarget.value }),
            },
            {
              id: 'report-to',
              label: t('analytics.reports.fields.to'),
              value: to ?? '',
              onChange: (event: ChangeEvent<HTMLInputElement>) =>
                update({ to: event.currentTarget.value }),
            },
          ]
        : [],
  };
}
