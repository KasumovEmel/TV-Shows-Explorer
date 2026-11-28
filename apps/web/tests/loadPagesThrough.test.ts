import assert from 'node:assert/strict';
import test from 'node:test';

import { loadPagesThrough } from '../src/app/pages/SearchPage/Results/components/ShowList/logic/tasks/loadPagesThrough';
import type { LoadPagesThroughParams } from '../src/app/pages/SearchPage/Results/components/ShowList/logic/types/LoadPagesThroughParams';


const criteria = { q: 'night', genre: 'Drama', page: 1 };
const first = {
  items: [],
  genres: [],
  page: 1,
  pageSize: 3 as const,
  totalBeforeFilter: 9,
  totalAfterFilter: 9,
};

void test('переход сохраняет загруженные страницы, повторяет только пропущенную и останавливается на последней', async () => {
  const accepted: number[] = [1];
  const requests: number[] = [];
  const signal = new AbortController().signal;
  const params: LoadPagesThroughParams = {
    criteria,
    signal,
    nextPage: 2,
    totalPages: 3,
    getTarget: () => 10,
    loadPage: async ({ criteria: input, signal: received }) => {
      assert.equal(received, signal);
      assert.deepEqual(input, { ...criteria, page: input.page });
      requests.push(input.page);
      if (input.page === 3 && requests.length === 2) {
        throw new Error('offline');
      }

      return { ...first, page: input.page };
    },
    append: (result) => accepted.push(result.page),
  };
  await assert.rejects(loadPagesThrough(params), /offline/);
  assert.deepEqual(accepted, [1, 2]);
  await loadPagesThrough({ ...params, nextPage: 3 });
  await loadPagesThrough({ ...params, nextPage: 4 });
  assert.deepEqual(accepted, [1, 2, 3]);
  assert.deepEqual(requests, [2, 3, 3]);
});

void test('поздний ответ отменённого поиска не добавляет группу и не запускает следующую', async () => {
  const controller = new AbortController();
  const requests: number[] = [];
  await assert.rejects(
    loadPagesThrough({
      criteria,
      signal: controller.signal,
      nextPage: 2,
      totalPages: 3,
      getTarget: () => 3,
      loadPage: async ({ criteria: input }) => {
        requests.push(input.page);
        controller.abort();

        return { ...first, page: input.page };
      },
      append: () => assert.fail('late page'),
    }),
    { name: 'AbortError' },
  );
  assert.deepEqual(requests, [2]);
});
