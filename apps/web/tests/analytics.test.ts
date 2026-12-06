import assert from 'node:assert/strict';
import test from 'node:test';

import { createAnalytics, EVENTS } from '../src/lib/analytics';
import type { AnalyticsAction } from '../src/lib/analytics';


void test('analytics works outside React and keeps the scope of a prepared event', () => {
  const sent: unknown[] = [];
  const { bind, track, prepareEvent } = createAnalytics<AnalyticsAction, string | null>({
    send: ({ action, scope }) => Promise.resolve(sent.push({ action, scope })),
  });
  const opened = { event: EVENTS.appOpened, context: {} } as const;
  const language = { event: EVENTS.languageChanged, context: { language: 'ru' } } as const;
  const home = { event: EVENTS.homeClicked, context: {} } as const;

  const onError = () => assert.fail('Unexpected analytics failure');

  track(opened);
  assert.deepEqual([...sent], []);
  bind({ scope: null, onError });
  const recordLanguage = prepareEvent(language);
  bind({ scope: 'account', onError });
  recordLanguage();
  track(home);

  assert.deepEqual(sent, [
    { action: opened, scope: null },
    { action: language, scope: null },
    { action: home, scope: 'account' },
  ]);
});
