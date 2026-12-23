# Names and contracts in JavaScript and TypeScript

Apply these conventions to handwritten code. Keep external protocols and public names compatible with existing callers.

| Item | Name | Example |
| --- | --- | --- |
| Component | PascalCase | `SearchField/SearchField.tsx` |
| Action or calculation | A verb in camelCase | `selectGenre.ts`, `formatDuration.ts` |
| Operations on one value | The name of the value | `currentTab.ts` with `getCurrentTab` and `setCurrentTab` |
| Hook | `use` and the purpose | `logic/hooks/useSuggestions.ts` |
| Boolean flag that you define | `is` and the fact it describes | `isSelected`, `isRetryAllowed`, setter `setIsSelected` |
| Count, data, error, or message | The meaning of the value | `itemCount`, `items`, `error`, `errorMessage` |

Apply the Boolean rule to variables, parameters, fields, props, and state that you control. Keep external names such as `response.ok` and `disabled={isDisabled}` at the boundary. Give the internal value a local name, for example `const isSuccessful = response.ok`.

## Parameters

For one input, you can pass the value directly. For several inputs, use one object with named fields. Apply this rule to your functions, methods, constructors, and callback types. Destructure the object in the signature or the body.

```ts
// logic/types/SelectGenreParams.ts
import type { SearchCriteria } from './SearchCriteria'

export type SelectGenreParams = {
  criteria: SearchCriteria
  genre: string
}
```

```ts
// logic/tasks/selectGenre.ts
import type { SelectGenreParams } from '../types/SelectGenreParams'

export function selectGenre({ criteria, genre }: SelectGenreParams) {
  return { ...criteria, genre: genre || undefined, page: 1 }
}
```

Keep the argument order of external APIs such as `Array.map`, middleware, and generator transport functions. For every custom positional adapter, name the external contract beside the signature. Do not edit a generated client by hand.

## Types

- Put public props in `types.ts` under the component owner.
- For other named contracts, use `types.ts`, `*.types.ts` or a `types/` directory at the contract owner.
- Put internal types in `logic/types/`. For a Task with its own directory, keep private types in its `types.ts`. Keep Task types independent of View types.
- Put named interfaces, unions, parameter types, and callback types in type files.
- If the code needs only the type, use `import type`.
- For simple annotations and nullable references, use built-in types. If a name adds no information, keep type inference.

## Check the contract

Check each call and each use of the function as a value. Select a genre on page 3. The result must keep the original query and select page 1. Check that the result preserves the other fields. The input object must stay unchanged. An empty genre removes the restriction.
