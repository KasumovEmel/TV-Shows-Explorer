# Как проверить правило, HTTP и отмену в Node

Выбирай вход по причине дефекта. Каждый блок ниже можно запустить отдельным файлом в указанном каталоге. В рабочей ветке дополняй группу существующего владельца только при пробеле в покрытии.

## Правило смены жанра

В `apps/web/tests/` начни с `tasks.test.ts`. Если сломался пересчёт критериев, дай `selectGenre` обычные значения. Обвязка React не нужна.

```ts
import assert from 'node:assert/strict';
import test from 'node:test';

import { selectGenre } from '~/routes/SearchPage/logic/tasks/selectGenre';

void test('выбор жанра возвращает страницу 1 и сохраняет запрос', () => {
  const criteria = { q: 'night', page: 3 };
  const actual = selectGenre({ criteria, genre: 'Comedy' });
  assert.deepEqual(actual, { q: 'night', genre: 'Comedy', page: 1 });
});

void test('снятие фильтра убирает жанр и сбрасывает страницу', () => {
  const criteria = { q: 'night', genre: 'Drama', page: 2 };
  const actual = selectGenre({ criteria, genre: '' });
  assert.deepEqual(actual, { q: 'night', genre: undefined, page: 1 });
});
```

Если вернуть старый `page`, первая проверка получит 3 вместо 1. Если потерять `q`, сравнение всего публичного результата тоже упадёт. Проверка только `genre` пропустит оба дефекта. Если ломается передача параметров из экрана, проверь действие в браузере по `sa-testing-browser.md`.

## Когда валидатор стоит проверить через HTTP

Если меняется самостоятельный алгоритм валидации, подай корректное значение, границу и ошибку напрямую. Когда важна реакция маршрута, вызови весь HTTP-вход. В `apps/server/tests/` смотри `catalog.test.ts`. В этом примере Hono, валидация, каталог и преобразование TVmaze настоящие. Заменён только транспорт поставщика.

```ts
import assert from 'node:assert/strict';
import test from 'node:test';

import { createApp } from '../src/app';
import { ShowCatalog, TvMazeClient } from '../src/catalog';
import { FavoritesStore } from '../src/favorites';

void test('пустой запрос отклонён до TVmaze, корректный возвращает сериал', async (t) => {
  const transport = t.mock.fn(async () =>
    Response.json([{ show: { id: 7, name: 'Night Flight', genres: ['Drama'] } }]),
  );
  const app = createApp({
    catalog: new ShowCatalog({ api: new TvMazeClient({ transport }) }),
    favorites: new FavoritesStore(),
  });

  const invalid = await app.request('/api/shows?q=%20');
  assert.equal(invalid.status, 400);
  assert.equal((await invalid.json()).code, 'invalid_input');
  assert.equal(transport.mock.callCount(), 0);

  const valid = await app.request('/api/shows?q=night');
  assert.equal(valid.status, 200);
  assert.deepEqual((await valid.json()).items, [
    { id: '7', originalTitle: 'Night Flight', genres: ['Drama'] },
  ]);
  assert.equal(transport.mock.callCount(), 1);
});
```

Успешная ветка подтверждает, что подмена подключена, а возврат `400` отличает отказ валидации от ошибки поставщика. Для изменения кеша используй `catalog-cache.test.ts`. Для изменения реакции на отказ поставщика начни с `upstream.test.ts`. Ни одна локальная подмена не подтверждает доступность живого сервиса.

## Если операция завершилась после отмены

Для `apps/web/tests/` проверь `runAbortableRequest.test.ts`. Браузер может физически прервать HTTP. В этом примере промис уже разрешён, но продолжение после `await` ещё не выполнялось. Синхронно отмени операцию и дождись обработки результата.

```ts
import assert from 'node:assert/strict';
import test from 'node:test';

import { runAbortableRequest } from '~/lib/abortableRequest';

void test('после отмены поздний результат не доходит до подписчиков', async (t) => {
  const notify = t.mock.fn();
  const request = runAbortableRequest({
    run: () => Promise.resolve('old'),
    onSuccess: notify,
    onError: notify,
    onSettled: notify,
  });
  request.abort();
  assert.equal(await request.finished, false);
  assert.equal(notify.mock.callCount(), 0);
});
```

Проверка сразу после `abort()` может пройти до обработки ответа. Здесь момент проверки задаёт `finished`. Для отказа заверши операцию ошибкой и проверь отсутствие уведомления после отмены. Отдельно проверь успешную операцию без отмены, чтобы потеря всех вызовов не выглядела исправлением.

## Запуск из корня

```sh
pnpm --filter @season-one/web exec node --import tsx --test tests/tasks.test.ts tests/runAbortableRequest.test.ts
pnpm --filter @season-one/server exec node --import tsx --test tests/catalog.test.ts
pnpm test:unit
```

Указаны существующие файлы. Если добавил свой, укажи его в целевом запуске и проверь имя выполненного теста в отчёте.
