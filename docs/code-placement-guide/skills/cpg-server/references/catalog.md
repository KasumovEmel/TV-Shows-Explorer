# Catalog API example

Read when the task involves contract generation, a server cache or per-user storage. This example shows one project layout. Check the directory names, scripts, and libraries in your project. Keep the error handling your application already has.

## Application setup and contract

- `app.ts` builds the Hono application. `index.ts` creates dependencies from `storage.ts` and starts the service. At shutdown, it stops cleanup timers. Handlers receive dependencies through a typed context.
- `packages/contracts/` contains the specification. If the project defines `api:generate`, run it to update the Orval output. An export in `operations.ts` connects the operation to its handler. `api:check` checks that the output matches the source. Keep the public signatures and their argument order.
- On the client, the generated `searchShows` function uses the shared transport in `lib/http/`. The request owner passes `signal` through to the transport. For a continuous event stream, use the existing subscription adapter.

## Search and cache

1. `catalog/handlers/searchShows.ts` receives validated criteria and returns JSON. `ShowCatalog.search` passes data, the cache, and the source to `searchCatalog`.
2. In this example, the provider returns all matches for a title. Trim the title for the cache key. Reuse an unexpired result or an active request for the same key. After failure, allow a retry.
3. The provider adapter uses the same converter for each card and for a lookup by ID. For text without markup, call the public `lib/htmlText` entry point.
4. Save cards by ID. Collect genres from all results. Apply the filter, then select a page. If you split the Task, keep the private `paginateShows` step in `catalog/logic/tasks/searchCatalog/`.

For a cache test, use a clock you control, separate empty stores, and a fake transport. Before the cache entry expires, request one title with two different genres. Expect one provider call and two filter operations.

If the provider applies a filter, include that filter in the key. For personal data, include the access scope in the key or exclude the data from the shared cache.

For this catalog, preserve the provider's `429` status and forward `Retry-After` whenever the provider returns it. The client owns the message text.

## Access and writes

The server identifies the user through a valid session. An ID in the request body alone grants no access. In this example, session storage maps a token hash to an account. Favorites storage groups snapshots by user.

`saveFavorite` checks for an existing entry before it loads the card. After the wait, the store checks session expiry and duplicates in the same atomic operation as the write.

Always check access to a private resource, regardless of link visibility. If you split a long Task such as `readSummary`, keep result assembly in `analytics/logic/tasks/readSummary/index.ts` and put its private steps beside it.
