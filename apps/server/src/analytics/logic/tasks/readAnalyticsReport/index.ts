import { ApiFailure } from '../../../../errors';
import { guestSubjectId } from '../../../cursor/schema';
import { dayKey, getReportDays, millisecondsPerDay } from './getReportDays';
import { selectReportSample } from './selectReportSample';
import type { ReadAnalyticsReportInput } from './types';


const detailLimit = 12;

export function readAnalyticsReport({ query, records, now }: ReadAnalyticsReportInput) {
  const { metric, groupBy, audience, detail } = query;
  if (metric === 'visits' && (detail || groupBy === 'detail')) {
    throw new ApiFailure({
      status: 400,
      code: 'invalid_input',
      message: 'Invalid report breakdown',
    });
  }
  const { from, to } = getReportDays({ query, now });
  const groups = new Map<string, number[]>();
  const samples: number[] = [];

  if (groupBy === 'day') {
    for (let time = from; time <= to; time += millisecondsPerDay) {
      groups.set(dayKey(time), []);
    }
  } else if (groupBy === 'audience') {
    for (const key of audience === 'all' ? ['guests', 'accounts'] : [audience]) {
      groups.set(key, []);
    }
  }

  for (const { event, subjectId } of records) {
    const category = subjectId === guestSubjectId ? 'guests' : 'accounts';
    const { occurredAt } = event;
    if (
      occurredAt < from ||
      occurredAt >= to + millisecondsPerDay ||
      (audience !== 'all' && audience !== category)
    ) {
      continue;
    }
    const sample = selectReportSample({ event, metric });
    if (!sample || (detail && detail !== sample.detail)) {
      continue;
    }
    const breakdown = groupBy === 'audience' ? category : sample.detail;
    const key = groupBy === 'day' ? dayKey(occurredAt) : breakdown;
    if (!key) {
      continue;
    }
    const value = sample.durationMs ?? 1;
    samples.push(value);
    const group = groups.get(key);
    if (group) {
      group.push(value);
    } else {
      groups.set(key, [value]);
    }
  }

  const isDuration = metric === 'duration';

  const aggregate = (values: number[]) => (isDuration ? medianSeconds(values) : values.length);

  const rows = [...groups].map(([key, values]) => ({
    key,
    value: aggregate(values),
    sampleCount: values.length,
  }));
  if (groupBy === 'detail') {
    // oxlint-disable-next-line project/object-parameters -- Array.sort передаёт две строки отдельно.
    rows.sort((a, b) => b.sampleCount - a.sampleCount || a.key.localeCompare(b.key));
  }

  return {
    total: aggregate(samples),
    sampleCount: samples.length,
    rows: groupBy === 'detail' ? rows.slice(0, detailLimit) : rows,
  };
}

function medianSeconds(values: number[]) {
  if (!values.length) {
    return null;
  }
  // oxlint-disable-next-line project/object-parameters -- Array.sort передаёт два значения отдельно.
  values.sort((a, b) => a - b);
  const lower = values[Math.floor((values.length - 1) / 2)];
  const upper = values[Math.floor(values.length / 2)];

  return (lower + upper) / 2000;
}
