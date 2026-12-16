import assert from 'node:assert/strict';
import test from 'node:test';

import { toggleCardLayout } from '~/features/cardLayout/CardLayoutProvider/logic/tasks/toggleCardLayout';


void test('выбор вида карточек снимает локальное предпочтение при возврате к серверному виду', () => {
  for (const isServerPoster of [true, false]) {
    const isCurrentPoster = toggleCardLayout({ isCurrentPoster: null, isServerPoster });
    assert.equal(isCurrentPoster, !isServerPoster);
    assert.equal(toggleCardLayout({ isCurrentPoster, isServerPoster }), null);
  }
});

void test('после смены серверного флага кнопка переключает текущий вид', () => {
  assert.equal(toggleCardLayout({ isCurrentPoster: true, isServerPoster: true }), false);
  assert.equal(toggleCardLayout({ isCurrentPoster: false, isServerPoster: false }), true);
});
