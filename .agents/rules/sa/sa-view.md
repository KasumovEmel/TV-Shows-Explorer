# View

- Оставляй в View разметку, подключение дочерних компонентов и стилей. Для собственного поведения вызывай один `usePresenter(props)`.
- Готовый prop можно читать прямо в JSX: `{props.title}`. Если длительность пришла в секундах, Presenter форматирует её и возвращает `formattedDuration`. Выделенную для этого [утилиту](sa-utils.md#как-выбрать-владельца) вызывает Presenter. Пропускать готовый заголовок через Presenter только ради переименования избыточно.
- View может отрисовать коллекцию через `.map()` и завершить рендер через `if (!isVisible) return null`. Presenter вычисляет `isVisible`, фильтрует данные, подписывается на изменения и готовит обработчики.
- Для постоянной подписи SA допускает перевод по фиксированному ключу прямо в JSX, если это принято в проекте. Когда выбор текста зависит от состояния, Presenter возвращает готовую подпись. Например, надпись кнопки избранного зависит от `isSaved`.
- Компоненту, который только отображает props, достаточно JSX. Например, `Label` может сразу вернуть `<span>{text}</span>`.

Пример контракта для [GenreChip](../../../apps/web/src/app/pages/SearchPage/Results/components/GenreChip/GenreChip.tsx). Presenter готовит подпись, View задаёт доступную семантику кнопки.

```tsx
export function GenreChip(props: GenreChipProps) {
  const { label, isSelected, select } = usePresenter(props);

  return (
    <Button variant="chip" aria-pressed={isSelected} onClick={select}>
      {label}
    </Button>
  );
}
```
