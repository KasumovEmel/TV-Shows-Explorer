# Modules group independent scenarios in one business area

A client module makes related work easier to find. It groups existing branches without giving them a common lifetime. Use `modules/` as the folder name for a business area when this grouping helps.

## Require evidence from the current tree

1. Name at least two outcomes that can finish independently. Login starts a session, recovery restores access and registration creates an account.
2. Locate their screens, shared controls and flows. Show which unrelated branches obscure them and what a real change requires you to find.
3. Try a smaller fix. A shared field can move to `components/`. A shared rule can move to a Task. One multi-screen registration can live in `flows/signUp/`.
4. Group the branches only when the smaller move still leaves the area difficult to navigate. Keep unrelated code in place.

## Same product, two different decisions

A small app contains `LoginPage/`, `ResetPasswordPage/`, `SignUpPage/` and `HomePage/`. All are easy to find. Leave them in the existing page tree. An authentication microfrontend may already provide exactly the boundary the team needs.

In a larger app, login and recovery sit among billing and reports routes. The shared fields are mixed with order controls. Registration steps live beside checkout and refunds. Changing credential entry requires finding pieces in three unrelated lists. A module can gather the authentication branches while preserving their separate outcomes.

| Current path under `src/` | Proposed path | What moves with it |
| --- | --- | --- |
| `app/pages/LoginPage/` | `modules/auth/pages/LoginPage/` | Login form, Presenter, private hooks, styles and tests |
| `app/pages/ResetPasswordPage/` | `modules/auth/pages/ResetPasswordPage/` | Recovery form and its link validation |
| `flows/signUp/` | `modules/auth/flows/signUp/` | The existing registration attempt, its private routes and draft |
| `app/components/CredentialFields/` | `modules/auth/components/CredentialFields/` | Fields shared only by authentication screens |

The app keeps its route table, startup providers and global session listener. Login can start a session through the session owner's public operation. The registration draft still belongs to the flow. A shared word such as “user” cannot justify moving the profile, avatar, history and account preferences together.

## Decide on nested folders separately

```text
modules/auth/
├── pages/
│   ├── LoginPage/
│   └── ResetPasswordPage/
├── components/CredentialFields/
└── flows/signUp/
    ├── index.ts
    └── pages/
```

This tree has no `features/`. If login and recovery later share a challenge with its own attempt limits and expiry, first check whether a shared Task or existing provider can enforce the rules. Introduce `modules/auth/features/twoFactor/` only when those callers need one independent capability. If payments also need it, reconsider the closest common owner and whether both challenges really follow the same rules.

A module can hold several pages without any features or flows. Keep each page's private files with that page. Add shared logic at the module only for actual consumers. Keep independent libraries in `src/lib/`. Do not create `modules/auth/lib/`, an alias per module or a module-wide Store by convention.

## Preserve public entries

A client module has no aggregate `modules/auth/index.ts`. Import each published component, page or flow by its own entry. A server module that implements operations can still have a contract entry.

```ts
// App route table
import { LoginPage } from '~/modules/auth/pages/LoginPage';
import { signUpRoutes } from '~/modules/auth/flows/signUp';
```

```ts
// modules/auth/pages/LoginPage/LoginPage.tsx
import { CredentialFields } from '~/modules/auth/components/CredentialFields';
import { usePresenter } from './usePresenter';
```

The app registers the routes once. Preserve URLs and deep links. The route table cannot import a private registration step. Login has no access to the recovery page's Presenter or registration Store.

## Check dependencies and simplify

- A post card can use a public avatar from `~/modules/users/components/Avatar` if project rules permit it. The profile can use a public post list. Trace actual imports and re-exports. A cycle appears if the avatar reaches the profile, which reaches the list and the card. Pass an event through props or move the independent part to a common owner.
- Open login and recovery independently. Cancelling registration must leave both usable. Check lazy imports, navigation and old links after the move.
- If the application splits and the new repository contains only authentication, compare its source root with the module. Remove the redundant level when it adds no boundary. Preserve public consumers during migration.
