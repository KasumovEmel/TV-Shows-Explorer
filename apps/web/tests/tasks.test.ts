import assert from 'node:assert/strict';
import test from 'node:test';

import { changeFavorite } from '~/modules/catalog/features/favorites/logic/tasks/changeFavorite';
import { selectGenre } from '~/modules/catalog/routes/SearchPage/logic/tasks/selectGenre';


void test('выбор жанра сбрасывает номер страницы', () => {
  const criteria = selectGenre({ criteria: { q: 'night', page: 3 }, genre: 'Comedy' });
  assert.deepEqual(criteria, { q: 'night', genre: 'Comedy', page: 1 });
  assert.deepEqual(selectGenre({ criteria, genre: '' }), { q: 'night', genre: undefined, page: 1 });
});

void test('избранное применяет подтверждённую запись к актуальному списку', async (t) => {
  const signal = new AbortController().signal;
  const show = { id: '7', originalTitle: 'Night', genres: ['Drama'] };
  const other = { ...show, id: '8' };
  const items = [other];
  const request = t.mock.fn(async () => ({ items }));
  const operations = {
    addFavorite: t.mock.fn(async () => {}),
    removeFavorite: request,
  };
  const selection = { show, signal, operations };
  const add = await changeFavorite({ ...selection, isSaved: true });
  assert.deepEqual(add([other, show]), [show, other]);
  assert.deepEqual(operations.addFavorite.mock.calls[0].arguments, [show.id, { signal }]);
  const remove = await changeFavorite({ ...selection, isSaved: false });
  assert.equal(remove([show]), items);
  assert.deepEqual(
    request.mock.calls.map((call) => call.arguments),
    [[show.id, { signal }]],
  );
});

void test('ошибка записи избранного доходит до вызывающей стороны', async () => {
  const signal = new AbortController().signal;

  const fail = async () => {
    throw new Error('offline');
  };

  const selection = {
    signal,
    show: { id: '7', originalTitle: 'Night', genres: [] },
    operations: { addFavorite: fail, removeFavorite: fail },
  };
  for (const isSaved of [true, false]) {
    await assert.rejects(changeFavorite({ ...selection, isSaved }), /offline/);
  }
});
