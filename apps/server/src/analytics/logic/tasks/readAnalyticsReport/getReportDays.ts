import { ApiFailure } from '../../../../errors';
import type { ReportDateInput } from './types';


export const millisecondsPerDay = 86_400_000;
const periodDays = { week: 7, month: 30, quarter: 90 };

export function dayKey(time: number) {
  return new Date(time).toISOString().slice(0, 10);
}

export function getReportDays({ query, now }: ReportDateInput) {
  const today = Math.floor(now / millisecondsPerDay) * millisecondsPerDay;
  if (query.period !== 'custom') {
    return { from: today - (periodDays[query.period] - 1) * millisecondsPerDay, to: today };
  }

  const from = Date.parse(query.from ?? '');
  const to = Date.parse(query.to ?? '');
  if (
    !Number.isFinite(from) ||
    !Number.isFinite(to) ||
    dayKey(from) !== query.from ||
    dayKey(to) !== query.to ||
    from > to ||
    to > today ||
    to - from > 365 * millisecondsPerDay
  ) {
    throw new ApiFailure({ status: 400, code: 'invalid_input', message: 'Invalid report dates' });
  }

  return { from, to };
}
