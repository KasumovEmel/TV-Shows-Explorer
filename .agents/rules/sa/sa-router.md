# Router

- По результату Task или событию UI Presenter решает, нужен ли переход и куда. Router выполняет переход. Оставляй URL и браузерную историю на стороне UI.
- В этом проекте Presenter читает путь через `useLocation` Wouter, а [Router](../../../apps/web/src/app/router/Router.tsx) выбирает экран из `app/pages/`. При открытии избранного поиск остаётся смонтированным и скрытым. Ссылки шапки используют `Link`. Общий [обработчик aroundNav](../../../apps/web/src/lib/navigation/adapters/transitionNavigation.ts) включает View Transitions с учётом настройки уменьшенного движения.
- Сценарий должен работать и при другом способе навигации. Например, добавление сериала в избранное можно выполнить на обоих экранах.

Пример имени флага для [Presenter роутера](../../../apps/web/src/app/router/usePresenter.ts).

```ts
import { useLocation } from 'wouter';

export function usePresenter() {
  const [path] = useLocation();

  return { isFavoritesPage: path === '/favorites' };
}
```
