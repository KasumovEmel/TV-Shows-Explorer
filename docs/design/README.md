# Дизайн Season One

[Каталог компонентов](../../apps/web/tests/UiKitPreview/UiKitPreview.tsx) показывает варианты UI Kit в тестовой сборке. [Браузерные тесты](../../apps/web/tests/browser/ui-kit.spec.ts) проверяют их поведение.

- [Цвета и размеры](tokens.json), [тёмная тема](dark-colors.json) и [уведомления](notification-tokens.json) связаны с [палитрой приложения](../../apps/web/src/App/styles/palette.css).
- [Стили приложения](../../apps/web/src/App/global.css) подключают веб-шрифты из `fonts/`. Лицензии [Golos Text](fonts/OFL-GolosText.txt) и [Unbounded](fonts/OFL-Unbounded.txt) хранятся рядом.
- [Иконки приложения](../../apps/web/public/icons/) находятся в публичной папке клиента.
