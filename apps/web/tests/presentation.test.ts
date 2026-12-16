import assert from 'node:assert/strict';
import test from 'node:test';

import { cycleTheme } from '~/components/AppHeader/ThemeSelector/logic/tasks/cycleTheme';
import { getCoverText } from '~/domains/catalog/components/ShowCard/logic/utils/getCoverText';
import { isReportQuery } from '~/routes/AnalyticsPage/AnalyticsReports/logic/tasks/isReportQuery';
import { createReportPlot } from '~/routes/AnalyticsPage/AnalyticsReports/ReportChart/logic/utils/createReportPlot';


void test('переключение темы возвращается к системной после светлой', () => {
  assert.equal(cycleTheme('system'), 'dark');
  assert.equal(cycleTheme('dark'), 'light');
  assert.equal(cycleTheme('light'), 'system');
});

void test('обложка сохраняет начальное число или инициалы первых двух слов', () => {
  assert.equal(getCoverText('  24 hours  '), '24');
  assert.equal(getCoverText('  один   дома  два  '), 'ОД');
  assert.equal(getCoverText('Night'), 'N');
});

void test('форма и сохранённые отчёты принимают одинаковые запросы', () => {
  const query = { metric: 'visits', period: 'week', audience: 'all', groupBy: 'day' };
  assert.equal(isReportQuery(query), true);
  assert.equal(isReportQuery({ ...query, groupBy: 'detail' }), false);
  assert.equal(isReportQuery({ ...query, metric: 'searches', groupBy: 'detail' }), true);
  assert.equal(isReportQuery({ ...query, detail: 'search' }), false);
  const custom = { ...query, period: 'custom', from: '2024-02-28' };
  assert.equal(isReportQuery({ ...custom, to: '2024-02-29' }), true);
  assert.equal(isReportQuery({ ...custom, to: '2024-02-30' }), false);
  assert.equal(isReportQuery({ ...custom, to: '2024-02-27' }), false);
});

void test('на графике пропуск разрывает линию, ноль остаётся точкой', () => {
  const { markers, path } = createReportPlot([0, null, 1]);
  assert.deepEqual(markers, [
    { x: 4, y: 112 },
    { x: 596, y: 8 },
  ]);
  assert.equal(path.trim().split(/\s+/u).join(' '), 'M4,112 M596,8');
  assert.equal(createReportPlot([1]).path, 'M300,8');
});
