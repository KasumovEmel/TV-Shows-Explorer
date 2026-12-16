import assert from 'node:assert/strict';
import test from 'node:test';

import { changeFavorite } from '~/domains/catalog/features/favorites/logic/tasks/changeFavorite';
import { listFavorites } from '~/domains/catalog/features/favorites/logic/tasks/listFavorites';
import { selectGenre } from '~/routes/SearchPage/logic/tasks/selectGenre';
import { loadSearchPage } from '~/routes/SearchPage/Results/logic/tasks/loadSearchPage';


void test('search and genre tasks operate on plain criteria', async () => {
  const criteria = selectGenre({ criteria: { q: 'night', page: 3 }, genre: 'Comedy' });
  assert.deepEqual(criteria, { q: 'night', genre: 'Comedy', page: 1 });
  assert.deepEqual(selectGenre({ criteria, genre: '' }), { q: 'night', genre: undefined, page: 1 });
  const signal = new AbortController().signal;
  const result = {
    items: [],
    genres: [],
    page: 1,
    pageSize: 3 as const,
    totalBeforeFilter: 0,
    totalAfterFilter: 0,
  };
  assert.equal(
    await loadSearchPage({
      criteria,
      signal,
      // oxlint-disable-next-line project/object-parameters -- Подставная операция реализует сигнатуру клиента Orval.
      requestPage: async (params, options) => {
        assert.equal(params, criteria);
        assert.equal(options?.signal, signal);

        return result;
      },
    }),
    result,
  );
});
void test('избранное применяет подтверждённую запись к актуальному списку', async (t) => {
  const signal = new AbortController().signal;
  const show = { id: '7', originalTitle: 'Night', genres: ['Drama'] };
  const other = { ...show, id: '8' };
  const items = [other];
  const request = t.mock.fn(async () => ({ items }));
  assert.equal(await listFavorites({ signal, request }), items);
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
    [[{ signal }], [show.id, { signal }]],
  );
});

void test('ошибка чтения или записи избранного доходит до вызывающей стороны', async () => {
  const signal = new AbortController().signal;

  const fail = async () => {
    throw new Error('offline');
  };

  const selection = {
    signal,
    show: { id: '7', originalTitle: 'Night', genres: [] },
    operations: { addFavorite: fail, removeFavorite: fail },
  };
  await assert.rejects(listFavorites({ signal, request: fail }), /offline/);
  for (const isSaved of [true, false]) {
    await assert.rejects(changeFavorite({ ...selection, isSaved }), /offline/);
  }
});
