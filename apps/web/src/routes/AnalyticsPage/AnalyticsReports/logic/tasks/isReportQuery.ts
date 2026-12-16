import { isReportBreakdownAllowed } from './isReportBreakdownAllowed';
import {
  GetAnalyticsReportAudience,
  GetAnalyticsReportGroupBy,
  GetAnalyticsReportMetric,
  GetAnalyticsReportPeriod,
} from '~/api/generated/catalog.schemas';
import type { GetAnalyticsReportParams } from '~/api/generated/catalog.schemas';


const datePattern = /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/;
const maxRange = 365 * 86_400_000;

export function isReportQuery(value: unknown): value is GetAnalyticsReportParams {
  if (!value || typeof value !== 'object') {
    return false;
  }
  const query = value as Partial<GetAnalyticsReportParams>;

  return (
    typeof query.metric === 'string' &&
    Object.hasOwn(GetAnalyticsReportMetric, query.metric) &&
    typeof query.groupBy === 'string' &&
    Object.hasOwn(GetAnalyticsReportGroupBy, query.groupBy) &&
    typeof query.period === 'string' &&
    Object.hasOwn(GetAnalyticsReportPeriod, query.period) &&
    typeof query.audience === 'string' &&
    Object.hasOwn(GetAnalyticsReportAudience, query.audience) &&
    (query.detail === undefined ||
      (typeof query.detail === 'string' && query.detail.length > 0 && query.detail.length <= 32)) &&
    isReportBreakdownAllowed({
      metric: query.metric,
      groupBy: query.groupBy,
      detail: query.detail,
    }) &&
    (query.period !== 'custom' || isCustomRangeValid(query))
  );
}

function isCustomRangeValid({ from, to }: Partial<GetAnalyticsReportParams>) {
  if (
    typeof from !== 'string' ||
    typeof to !== 'string' ||
    !datePattern.test(from) ||
    !datePattern.test(to)
  ) {
    return false;
  }
  const start = Date.parse(from);
  const end = Date.parse(to);

  return (
    Number.isFinite(start) &&
    Number.isFinite(end) &&
    new Date(start).toISOString().slice(0, 10) === from &&
    new Date(end).toISOString().slice(0, 10) === to &&
    start <= end &&
    end <= Date.now() &&
    end - start <= maxRange
  );
}
