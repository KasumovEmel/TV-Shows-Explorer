# Presenter

- В TV Shows Explorer храни основной `usePresenter.ts` рядом с View, вспомогательные хуки — в `logic/hooks/`. В [дереве лекции, 25:21](https://www.youtube.com/watch?v=KVT-x_6Brm0&t=1521s) основной Presenter и остальные хуки лежат в `logic/`. Presenter возвращает готовые данные, флаги и обработчики. Состояние нескольких дочерних компонентов принадлежит ближайшему общему владельцу.
- Событие и момент эффекта принадлежат Presenter или его хуку. Для обычной функции, которая выполняет именованный шаг, создай `logic/utils/` с первого файла. Например, [useRemovalRows](../../../apps/web/src/app/pages/FavoritesPage/logic/hooks/useRemovalRows.ts) хранит состояние в React и после успешного удаления вызывает `animateFavoriteRemoval({ button, update })`. Утилита обращается к DOM и вызывает колбэк после анимации. [Выбор между хуком, Task и утилитой](sa-utils.md#как-выбрать-владельца)
- Вызывай Task из обработчика или из хука загрузки. Хук хранит текущий результат и отменяет устаревшую загрузку. Загрузку, ошибку без данных и успешную пустую выдачу различай по фактам, которые получает Presenter.
- Если индикатор принадлежит одной кнопке, её Presenter включает `isLoading` перед `await goToNextPage()` и снимает его в `finally` при успехе и ошибке. Сбой передай обработчику ошибок UI один раз. Проверка последней страницы и откат номера принадлежат [Task перехода](sa-tasks.md#несколько-шагов-и-откат).
- Presenter выбирает, нужен ли переход и куда. Router выполняет переход. Фокус, прокрутка и повтор запроса также принадлежат Presenter.
- Если хук объединяет несколько обязанностей, выдели одну по смыслу. Например, `useSearchQuery` управляет текстом и отменой поиска, а `useSearchPage` загружает страницу с текущими критериями.

В [LogoutButton из лекции, 23:30](https://www.youtube.com/watch?v=KVT-x_6Brm0&t=1410s) ожидание и ошибка принадлежат одной кнопке. В TV Shows Explorer вход и выход используют общий `isPending` из [useAuth](../../../apps/web/src/app/logic/auth/hooks/useAuth.ts). [Presenter меню](../../../apps/web/src/app/components/AppHeader/SettingsMenu/usePresenter.ts) закрывает меню, возвращает фокус и вызывает `account.logout()`. Хук сессии ожидает `api.logout({ signal })`. При успехе он запрашивает переход на `/` с заменой записи истории, а в `beforeNavigate` для актуальной операции сбрасывает сессию и флаг ожидания. При ошибке он передаёт сбой в `useRequestError` и снимает флаг. Изменения этого сценария вноси у владельца соответствующего шага.

Пример именования флагов для [Presenter выдачи](../../../apps/web/src/app/pages/SearchPage/Results/usePresenter.ts).

```ts
const isLoading = isEntering || (!data && !isFailed);
const isLoadError = isFailed && !isEntering;
const isEmpty = !isLoading && data?.items.length === 0;
```
