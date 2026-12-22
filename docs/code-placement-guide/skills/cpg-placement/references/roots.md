# Start with the smallest working tree

Read when the task starts an application or adds a directory directly under `src/` or `app/`. A single screen can own a complete application. Start at the client source root. Keep the existing convention for `pages/`, `screens/` or `routes/`. Never create a parallel tree to match these examples.

```text
src/
├── index.tsx
└── app/
    ├── App.tsx
    └── pages/CatalogPage.tsx
```

The entry point creates services. The app registers routes and providers. The page renders the catalog. When the page gains a second file, it becomes `pages/CatalogPage/` with `index.ts` and the import `./pages/CatalogPage` keeps working. Add a Presenter when the page needs state or effects. A project may never need `features/`, `flows/` or `modules/`.

## Try the current owner first

| Actual change | Smallest useful move |
| --- | --- |
| The app needs a provider at startup | Wire it into `index.tsx` and `app/App.tsx`. |
| Orders gets its own URL | Register `app/pages/OrdersPage/` in the existing route table. |
| Two layouts of Orders share a card | Move it to `OrdersPage/components/OrderCard/`. Keep its Presenter, styles and tests together. |
| Two panels need the same selection | Keep one value in their common parent and pass props and callbacks. |
| A form sends two dependent requests | Keep one Task in the form's `logic/tasks/`. |
| Several screens need a calculation | Share a Task for a business rule or a utility for a technical calculation at the closest common owner. |

## Grow one screen before grouping the application

Suppose only the catalog needs a search panel. Keep it directly under `CatalogPage/`. This example includes a Presenter because the panel opens, takes focus and loads suggestions. A component that only renders props is the single file `CatalogPage/SearchPanel.tsx`.

```text
app/pages/CatalogPage/SearchPanel/
├── index.ts
├── SearchPanel.tsx
├── usePresenter.ts
├── styles.module.css
└── logic/hooks/useSuggestions.ts
```

The props type lives in `SearchPanel.tsx`. Trimming the query is one expression in the Presenter. Neither needs a file of its own.

Adding a second layout to the catalog can justify `CatalogPage/components/SearchPanel/`. Sharing the panel between independent app pages can justify `app/components/SearchPanel/`. Neither move by itself gives search a new state lifetime.

## Three independent decisions

Before moving files, list the current paths and the concrete change that is hard to make. Trace actual callers, imports, writes and resets. A repeated word, a large file, future demand and symmetry with another area are weak reasons to move code.

| Question | Evidence for grouping | What stays outside |
| --- | --- | --- |
| Who enforces the same behavior for independent callers? | Search and details can both change favorites. Each tries to coordinate pending writes. Give `features/favorites/` the one update policy. | Search filters, details layout and the favorites page route |
| Who owns progress toward one outcome? | Address, delivery and confirmation share one attempt. No existing parent owns Back, invalidation and cancellation. Give `flows/checkout/` that job. | The persistent cart and account profile |
| Which independent scenarios are hard to find together? | Login, recovery and registration are scattered across mixed lists. Collect those branches in `modules/auth/`. | Unrelated routes and app startup |

These decisions can coexist. A checkout can read the cart through its public entry. Cancelling checkout clears the draft while the cart survives. If orders later need a module, move the checkout branch only if it belongs to orders. Keep a cart used by the catalog and header at their shared owner.

## Justify and verify a move

1. Show how the current tree handles the requirement. Identify what breaks or becomes hard to maintain.
2. Compare the smallest local fix. If a parent, component, hook, Task or utility suffices, use it.
3. List the files that change for the same reason. Include private tests, types and assets. Leave independent consumers in place.
4. Identify public entries, update imports and remove duplicate implementations. Recheck URLs, lazy imports, resets and cycles.
5. Revisit the decision when consumers disappear. If a single page can now own everything, move the code back and retire the obsolete group after checking existing callers.

## Other shared code

- Check the UI kit for a `Button` that needs only tokens, content and events. An `OrderCard` that knows the order model stays with its consumers.
- Keep replaceable integrations and cohesive libraries such as `lib/storage/` and `lib/dates/` at the application root. Never create `modules/<name>/lib/`. The popover still owns its tab key.
- Share compatible Tasks and libraries across applications. Create a package entry point only for a real external consumer. A new workspace or a generic `shared/` folder cannot decide ownership.

## Move a component in either direction

Initially, only a list uses `OrderList/OrderRow/`. A tile view under `OrdersPage/` needs the same row.

1. Move the entire row directory to `OrdersPage/components/OrderRow/`. Include the tests, styles, skeleton, local assets, types and Presenter.
2. Update the callers. Check both branches. Remove the old implementation.
3. If the tile view disappears, check dynamic imports and the public API for other consumers.
4. If only the list needs the row, move it back to the list.
5. If external callers depend on the old path, keep a compatible re-export until the agreed migration.

A text change alone does not require a move.
