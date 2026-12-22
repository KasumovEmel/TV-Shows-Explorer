# Code Placement Guide

<p align="center"><strong>English</strong> · <a href="README.ru.md">Русский</a></p>

Eight skills help coding agents decide where code belongs and what each file does. The guide covers the client, the server, and the API between them. The diagrams use React and TypeScript conventions.

## Quickstart

Copy the eight `cpg-*` directories into your project’s `.agents/skills/`. Copy `.agents/AGENTS.md` or merge it with existing instructions. Add the following line to your project’s agent instructions.

> For code placement and architecture reviews, read `.agents/AGENTS.md` and follow the relevant skill links.

Start a new session and try this prompt.

> Trace a user action from a button click to the result. Where does the app handle the click, apply business rules, and store the data? Show the file paths. Leave the code unchanged.

## Why?
When a rule changes, you need to know where to find it and which screens the change will affect. A file named `helpers.ts` gives you few clues. Start with **who needs the code**, then decide **what job it does**.

An **owner** is the component, screen, or part of the application responsible for a behavior and the lifetime of its data. When several components need the same behavior, find their closest common owner. Place the code there and choose a file within that folder by its role.

## What's Included?
### Minimal structure
```text
src/
├── index.tsx                 entry point
└── app/
    ├── App.tsx               services and routes
    └── pages/CatalogPage/    catalog screen and its local code
```
Start with [one screen](skills/cpg-placement/references/roots.md). Add `components/` at the closest common owner for shared UI. Keep the project's `pages/`, `screens/` or `routes/` convention.

### When to expand
**All four folders are optional.** Each arrow connects a concrete problem to the folder that can solve it. Add only the ones you need.
```mermaid
flowchart LR
    A["Screens update favorites inconsistently"] --> F["features/favorites/"]
    B["Checkout steps share one draft"] --> G["flows/checkout/"]
    C["Login and recovery code is scattered across the app"] --> M["modules/auth/"]
    D["Switch geocoders without changing forms"] --> L["lib/location/"]
```

- A [feature](skills/cpg-placement/references/features.md) owns a capability shared by independent screens. A shared button is enough while the parent handles favorites for both.
- A [flow](skills/cpg-placement/references/flows.md) tracks progress across screens toward one outcome and handles cancellation. A Task can handle several requests from one form.
- A [module](skills/cpg-placement/references/modules.md) groups independent scenarios in one business area. Leave them in place while they are easy to find.
- A [library](skills/cpg-lib/references/libraries.md) provides a technical capability through a public contract. One caller can justify isolating an SDK. A formatter shared by three screens can stay in their common owner's `logic/utils/`.

### Inside a screen or component
| Role | Responsibility and boundary |
| --- | --- |
| **View** · `SearchPanel.tsx` | Renders data, connects handlers and calls pure formatters. A component without state is this one file. Its prop types stay in it until another file imports them. |
| **Presenter** · `usePresenter.ts` | `usePresenter` is a React hook for one component. Add it only when the component needs its own state, effects, refs or handlers with decisions, such as opening a panel. It returns [only the fields and actions the View uses](skills/cpg-client/references/contracts.md). |
| **Separate hook** · `logic/hooks/` | Owns [a distinct behavior](skills/cpg-client/references/presenter.md). For example, `useSuggestions` manages loading and cancellation. Timers and controllers stay private. |
| **Task** · `logic/tasks/` | A plain function with one business outcome. It can calculate locally, call APIs, invoke other Tasks and use public Store methods. It works without React or an HTTP framework. |
| **Utility and helper** | A utility in `logic/utils/` performs technical work for several callers, such as formatting a price. A step with one caller stays in that caller's file. A helper supports a caller. Keep a private step beside its Task and choose [a role for new code](skills/cpg-functions/SKILL.md). |
| **Store and selector** | A private `store.ts` holds shared state at its owner. A pure selector computes a value from a snapshot, such as a count from a complete favorites list. |

Across independent branches, import public entries through `~/` rooted at `src/`. Use relative paths inside a branch. A multi-file [component's `index.ts`](skills/cpg-placement/references/exports.md) exports its View and required public types. Keep Presenters, Stores and internal steps private.

## How It Works
### Application startup
The [composition root](skills/cpg-client/references/bootstrap.md) chooses the provider and [passes dependencies](skills/cpg-lib/references/configuration.md) to the library. It supplies the resulting service to the app. A session subscription survives route changes and closes on sign-out.
```mermaid
flowchart TD
    Boot["Entry point"] -->|settings and provider| Lib["Library factory"]
    Boot -->|services| App["App and providers"] --> Router["Routes and screens"]
    App --> Listener["Session listener"] -->|event| Action["Task"]
```

### Inside a library · lib, core and adapters
Keep independent libraries under one `src/lib/` per app. Start with `index.ts` and the operations callers need. Add `core/` and `adapters/` when you need to separate an operation from data conversion or React.

- The [core](skills/cpg-lib/references/core.md) performs a technical operation independently of the screen. For example, it reads device coordinates, looks up an address and handles cancellation. The Task decides whether the shop delivers there. A utility formats the address for the form.
- [Adapters](skills/cpg-lib/references/adapters.md) bridge two contracts. A provider adapter converts the geocoder's fields into a stable address. A React adapter exposes the operation as a hook and cancels work on unmount.

Arrows in the [address example](skills/cpg-lib/references/core.md) show [runtime calls](skills/cpg-lib/references/dependencies.md). The Presenter and Task can call the public function directly. The core receives the lookup function at startup, so it has no need to import the adapter.
```mermaid
flowchart TD
    P["usePresenter"] --> R["React adapter · useCurrentAddress"] --> C["Core · getCurrentAddress"]
    P & T["Task"] --> C
    C -->|calls lookup| A["Provider adapter"] --> G["Geocoder"]
```

### From action to outcome
```mermaid
flowchart TD
    V["View"] -->|calls| P["usePresenter"]
    P --> H["Hook · useSuggestions"] --> D["Hook · useDebouncedQuery"]
    P --> U["Utility · formatting"]
    H -->|ready data| API["API client"]
    P & H -->|business rule| T["Task"] --> API
    P & H -->|reads and UI actions| S["Public Store operations"]
    T -->|reads and writes| S
```
Arrows show possible calls. Choose [one API path per request](skills/cpg-tasks/references/api-calls.md).

- **Hook → API.** The server already returns the required suggestions. The hook calls the operation directly and cancels obsolete requests.
- **Hook → Task → API.** Every form must exclude countries where a product cannot ship. The Task fetches the list and applies that rule.
- **Presenter → Task.** When the genre changes, `selectGenre` resets pagination and keeps the query. No network call is needed.

**Where does state live?** Start with the Presenter or a hook. Two children can share a parent’s state. Read cached data from its existing owner. Independent screens can share favorites through a [Store](skills/cpg-state/references/favorites.md). Presenters and hooks subscribe to values they display. An export button can read once on click.

A Presenter can open a shared sidebar through a public UI action. Adding a favorite goes through a Task. It updates the Store after confirmation. A previous account’s response cannot change the active account.

**What does the user see?** An [empty result](skills/cpg-state/references/derived.md) requires a successful response. Handle failure and cancellation separately. In a [checkout flow](skills/cpg-state/references/flow.md), changing country clears the shipping method and quote while keeping the contact email.

### Server and API
```mermaid
flowchart LR
    Client["Client"] -->|HTTP| Handler["Handler"] --> Task["Server Task"] --> Adapter["Adapter"] --> Service["External service"]
```
A handler in `handlers/` validates input and [builds the HTTP response](skills/cpg-server/references/outcomes.md). The server Task applies the rule. An adapter in `logic/api/` translates provider data. The client Presenter decides how to present the [operation outcome](skills/cpg-tasks/references/outcomes.md).

### Rules and examples by skill
**MUST** marks a requirement, **MUST NOT** a prohibition, **SHOULD** a recommendation and **MAY** an option. Each rule has one location. [AGENTS.md](AGENTS.md) routes a task to its skills and holds the rules they share. Each skill pairs examples with counterexamples and explains exceptions.

[Placement](skills/cpg-placement/SKILL.md) · [Functions](skills/cpg-functions/SKILL.md) · [UI and React](skills/cpg-client/SKILL.md) · [State and Stores](skills/cpg-state/SKILL.md) · [Business rules](skills/cpg-tasks/SKILL.md) · [Libraries](skills/cpg-lib/SKILL.md) · [Server](skills/cpg-server/SKILL.md) · [Architecture review](skills/cpg-review/SKILL.md)
