# Как проверить компонент и экран в Playwright

Размещай сценарии в `apps/web/tests/browser/`. Ниже два самостоятельных примера файлов. Они показывают, как строить проверки. Перед добавлением сравни их с действующими случаями, чтобы избежать дублей.

## Общий компонент отдельно от потребителя

Смонтируй примитив с фиксированными входами и наблюдаемым результатом действия. Для кнопки достаточно счётчика. Не подключай к ней поиск, сессию и сохранение в избранное. Обвязка в `fixture.tsx` открывает UI Kit независимо от основного приложения.

```ts
import { expect, test } from '@playwright/test';

test('кнопка доступна с клавиатуры и увеличивает счётчик один раз', async ({ page }) => {
  await page.goto('/fixture.html?ui-kit');
  const count = page.getByRole('status');
  const add = page.getByRole('button', { name: '+1' });
  await expect(count).toHaveText('0');
  await page.keyboard.press('Tab');
  await expect(add).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(count).toHaveText('1');
});
```

Сломанный порядок Tab обнаружит проверка фокуса. Двойной вызов даст 2 вместо 1. В `ui-kit.spec.ts` есть также восстановление, отключённая кнопка, переключатель, две ширины и локализация. Экрану остаётся проверить, какая операция привязана к кнопке.

Для нового поля со списком начни с таблицы состояний по дизайну. Например, у пустого поля список закрыт и очистка скрыта. По клику список раскрывается, очистка всё ещё скрыта. После выбора появляется очистка. Проверь каждое изменение, подпись, доступность вариантов и значение после очистки. Уточни, должен ли список открываться при Tab. Не переноси эти условия на обычную строку поиска без списка.

## Поле поиска и две стороны HTTP

Сначала в тесте можно написать `await page.getByRole('searchbox').fill(' night ')`. Когда повторяется весь ввод с подтверждением, оставь его в локальном Page Object. В этом примере `searchPanel` возвращает локаторы и действие. Условия успеха видны в самих тестах. Страница, обработчик ввода, HTTP-клиент и отображение данных работают вместе.

```ts
import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

import { respond, searchRoute } from './mockSearch';

function searchPanel(page: Page) {
  const field = page.getByRole('searchbox');

  return {
    field,
    clear: page.getByRole('button', { name: 'Clear search' }),
    async submit(value: string) {
      await field.fill(value);
      await field.press('Enter');
    },
  };
}

test('запрос содержит название без внешних пробелов', async ({ page }) => {
  await page.route(searchRoute, (route) => respond({ route, items: [] }));
  await page.goto('/');
  const sent = page.waitForRequest(searchRoute);
  await searchPanel(page).submit(' night ');
  const request = await sent;
  expect(request.method()).toBe('GET');
  expect(new URL(request.url()).searchParams.get('q')).toBe('night');
});

test('выдача показывает название из ответа, очистка убирает карточку', async ({ page }) => {
  const items = [{ id: '7', originalTitle: 'Night Flight', genres: [] }];
  await page.route(searchRoute, (route) => respond({ route, items }));
  await page.goto('/');
  const panel = searchPanel(page);
  await expect(panel.field).toHaveValue('');
  await expect(panel.clear).toBeHidden();
  await panel.submit('night');
  const card = page.getByRole('heading', { name: 'Night Flight' });
  await expect(card).toBeVisible();
  await panel.clear.click();
  await expect(panel.field).toHaveValue('');
  await expect(card).toHaveCount(0);
});

test('после 503 повтор отправляет прежний запрос и показывает пустую выдачу', async ({ page }) => {
  const queries: (string | null)[] = [];
  await page.route(searchRoute, (route) => {
    queries.push(new URL(route.request().url()).searchParams.get('q'));
    if (queries.length === 1) {
      return route.fulfill({ status: 503, body: '' });
    }

    return respond({ route, items: [] });
  });
  await page.goto('/');
  const panel = searchPanel(page);
  await panel.submit('unknown');
  const error = page.getByRole('alert').filter({ hasText: 'Couldn’t load the results' });
  await expect(error).toBeVisible();
  await expect(panel.field).toHaveValue('unknown');
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(page.getByText('No shows found')).toBeVisible();
  await expect(error).toBeHidden();
  expect(queries).toEqual(['unknown', 'unknown']);
});
```

Подмена в `mockSearch.ts` отвечает даже на ошибочный `q`. Отдельная проверка запроса обнаруживает потерю параметра. Заголовок `Night Flight` отличается от ввода и доказывает обработку ответа. Клик по той же кнопке, отсутствие которой проверяли в начале, защищает от ложного успеха из-за опечатки в локаторе.

## Когда важен порядок событий

В `search-request.spec.ts` подписка на событие устанавливается до действия. Не жди произвольное время. Используй управляемые часы и наблюдаемые события.

| Риск                 | Что сделать                                                                                         | Что доказывает результат                                                                                                  |
| -------------------- | --------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Ранний запрос        | Останови часы перед вводом, смени строку до порога. От последнего ввода продвинь 299 мс, затем 1 мс | До порога запросов нет. После него уходит только последнее значение                                                       |
| Отмена               | Дождись запроса A, подпишись на его `requestfailed`, запусти B                                      | У A причина `ERR_ABORTED`. Видна выдача B, сообщения об ошибке A нет                                                      |
| Позднее завершение   | В управляемой операции заверши A, пока B ещё ждёт. В другом случае заверши B, потом A               | В первом порядке индикатор B не гаснет. Во втором после обработки A остаются данные B. Дождись завершения обеих операций. |
| Повтор той же строки | Запусти A, B и снова A с разными результатами                                                       | Первый A не заменяет последний. Одинаковая строка не определяет владельца результата                                      |

## Когда нужен весь путь

Для покупки используй `tickets.spec.ts`. Оставь настоящими вход, API и хранилище. Создай отдельный сервер, включи возможность покупки, выбери место и подтверди покупку. Войди под вторым пользователем и проверь отсутствие билета. Вернись под владельцем и проверь сохранённый билет. Подмена POST успешным ответом скроет потерю записи. Закрой созданные контексты и сервер в `finally`.

Из корня запусти `pnpm --filter @season-one/web test ui-kit.spec.ts search-request.spec.ts tickets.spec.ts`. Для нового файла подставь его имя. Сверь имена выполненных сценариев в отчёте.
