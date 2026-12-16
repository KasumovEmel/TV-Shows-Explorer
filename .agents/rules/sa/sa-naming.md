# Имена в Simple Architecture

По имени должно быть понятно, как использовать значение. `isFailed` подходит для условия показа ошибки, `error` содержит саму ошибку, а `errorMessage` — текст для пользователя. Раздельные имена позволяют менять способ представления ошибки без изменения условий в JSX. При точечной правке старого кода сохраняй совместимость с его потребителями.

- **Task** называется по действию пользователя или системы. Используй глагол в начале и `camelCase`: `selectGenre`, `loadSuggestions`, `removeFavorite`. Для одного файла путь имеет вид `logic/tasks/selectGenre.ts`. При разбиении сценария его имя получает папка, например `logic/tasks/loadBooks/index.ts`.
- **Булева переменная** начинается с отдельного слова `is` в `camelCase`. Это касается локальных переменных, параметров, собственных полей, props и состояния. Назови проверяемый факт: `isSelected`, `isLoading`, `isListEmpty`, `isRetryAllowed`. Сеттер такого поля — `setIsSelected`.
- Сохраняй имена, заданные внешним контрактом. На границе присваивай значению собственное имя с `is`. Например, `const isSuccessful = response.ok` и `disabled={isDisabled}`. Для числа, списка или текста ошибки используй имена по смыслу: `itemCount`, `items`, `errorMessage`.
- **Утилиту** называй по выполняемой операции, например `normalizeQuery` или `readPreference`. Файл обычно носит то же имя. Для пары чтения и записи одного значения подойдёт существительное, например `currentTab.ts`. Глагольное имя подходит и Task, и утилите. Размещение определяй по [ответственности функции](sa-utils.md#как-выбрать-владельца).
- **Компонент и его папка** используют одно имя в PascalCase: `SearchField/SearchField.tsx`.

```ts
const isListEmpty = items.length === 0;
const isRetryAllowed = Boolean(error) && !isLoading;
const nextCriteria = selectGenre({ criteria, genre });
```
