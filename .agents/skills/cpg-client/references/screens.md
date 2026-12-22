# Screens and routing

## Choose a screen or a step

1. Keep an independent page in the existing route tree. For example, create `app/pages/OrdersPage/` and import `./OrdersPage` in `app/pages/Pages.tsx`. A link to another page adds no shared lifetime.
2. If the router uses the first match, put specific paths before general routes and the fallback.
3. Keep panels of a single form under the screen. Keep dependent requests in one Task. If a parent already owns all registration steps, extend it there.
4. If separate routes must carry one registration attempt and no existing owner keeps it together, register `~/flows/signUp` once. Keep the steps and draft private. In an existing auth module, use `~/modules/auth/flows/signUp` instead. The flow alone never requires a module.

For sign-up, the email survives Back and a failed verification. Editing that email invalidates the old verification. Cancel or finish, then start again with an empty draft. Login and password reset keep their own state.

The Presenter chooses the time and destination of a navigation action. The Router changes the route and manages history. A Task works without a URL.

Use the project navigation system for links. If a return to a page must preserve input, check the lifetime of the page and its data.

### Example with Wouter and protected pages

`Switch` checks routes in order. `Redirect replace` replaces the history entry for an unavailable page.

| Session state | Login page | Protected page |
| --- | --- | --- |
| The session check is pending | Wait for the result. | Keep private content unmounted until the session check ends. |
| Guest | Show the login form. | Redirect to login with a replacement history entry. |
| Known user | Open the start screen. | Check access to this section. |

If the task changes a guard, check a direct URL and the Back button. The server checks data access on every request.
