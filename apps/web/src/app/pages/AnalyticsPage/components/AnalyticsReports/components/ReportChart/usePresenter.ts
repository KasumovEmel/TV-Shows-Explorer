import { useId } from 'react';

import { useReportQuery } from '../../logic/hooks/useReportQuery';
import { describeReportDetail, describeReportGroup } from '../../logic/utils/describeReportDetail';
import { useTranslation } from '@/lib/localization';
import type { ReportChartProps } from './types';


export function usePresenter({ query, signal, onSessionError }: ReportChartProps) {
  const { t, language } = useTranslation();
  const { data, isLoading, isFailed, retry } = useReportQuery({ query, signal, onSessionError });
  const headingId = useId();
  const title = t(`analytics.reports.metrics.${query.metric}`);
  const isDuration = query.metric === 'duration';
  const isDaily = query.groupBy === 'day';
  const number = new Intl.NumberFormat(language, { maximumFractionDigits: isDuration ? 1 : 0 });
  const date = new Intl.DateTimeFormat(language, {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
  const values = data?.rows ?? [];
  const scale = Math.max(1, ...values.map(({ value }) => value ?? 0));

  const format = (value: number) =>
    isDuration
      ? t('analytics.reports.seconds', { value: number.format(value) })
      : number.format(value);

  const rows = values.map(({ key, value, sampleCount }) => {
    return {
      key,
      label: labelFor(key),
      readable: value === null ? '—' : format(value),
      share: value === null ? null : value / scale,
      sampleCount,
    };
  });

  function labelFor(key: string) {
    if (isDaily) {
      return date.format(new Date(key + 'T00:00:00Z'));
    }

    return query.groupBy === 'audience'
      ? t(`analytics.reports.audiences.${key}`)
      : describeReportDetail({ metric: query.metric, detail: key, t });
  }

  const step = 592 / Math.max(1, rows.length - 1);
  const start = rows.length === 1 ? 300 : 4;
  const points = rows.map(({ share }, index) =>
    share === null ? null : { x: start + index * step, y: 112 - share * 104 },
  );
  const path = points
    .map((point, index) => {
      const command = points[index - 1] ? 'L' : 'M';

      return point ? `${command}${point.x},${point.y}` : '';
    })
    .join(' ');
  const markers = points.filter(
    (point, index) =>
      point !== null && (points.length <= 7 || (!points[index - 1] && !points[index + 1])),
  );
  const chartRange = [rows[0]?.label, rows.length > 1 ? rows.at(-1)?.label : undefined];
  const period =
    query.period === 'custom'
      ? t('analytics.reports.customLabel', { from: query.from, to: query.to })
      : t(`analytics.reports.periods.${query.period}`);
  const { metric, groupBy, audience, detail } = query;
  const context = [period, describeReportGroup({ metric, groupBy, t })];
  if (audience !== 'all') {
    context.push(t(`analytics.reports.audiences.${audience}`));
  }
  if (detail) {
    context.push(describeReportDetail({ metric, detail, t }));
  }
  const isPartial =
    !!data && rows.reduce((count, row) => count + row.sampleCount, 0) < data.sampleCount;

  return {
    headingId,
    title,
    context: context.join(' · '),
    legend: isDuration ? t('analytics.reports.samples', { count: data?.sampleCount ?? 0 }) : '',
    total: data?.total == null ? '—' : format(data.total),
    isDaily,
    isDuration,
    isLoading,
    isFailed,
    retry,
    isEmpty: !!data && data.sampleCount === 0,
    hasValues: !!data?.sampleCount,
    partialLabel: isPartial ? t('analytics.reports.partial', { count: rows.length }) : '',
    rows,
    path,
    markers,
    chartRange,
    high: format(scale),
    zero: format(0),
    labels: {
      loading: t('analytics.reports.loading'),
      empty: t('analytics.reports.empty'),
      failed: t('analytics.reports.failed'),
      retry: t('analytics.reports.retry'),
      edit: t('analytics.reports.configure'),
      editTitle: t('analytics.reports.configureMetric', { title }),
      values: t('analytics.reports.values'),
      category: t('analytics.reports.category'),
      measure: t('analytics.reports.measure'),
      sampleCount: t('analytics.reports.sampleCount'),
    },
  };
}
