---
name: cpg-code-style
description: Apply JavaScript and TypeScript naming, parameter conventions, asynchronous syntax and file length limits.
---

# Review code conventions

Read [names, signatures and types](references/signatures.md) before changing a public signature. Preserve external contracts.

- Name Tasks and utilities with a verb in `camelCase`. Match the file or Task directory to the operation. Name grouped files after the shared value.
- Prefix every owned Boolean variable, parameter, field, prop and state value with `is` as a separate word in `camelCase`. Use `isReady` and setter `setIsReady`. Preserve external names and map them at the boundary.
- For multiple inputs to your functions, methods, constructors and callback types, require one object with named fields. A single input may pass directly. Keep positional signatures required by external APIs. Name the governing contract beside every custom positional adapter.
- Put named interfaces, unions, parameters and callback types in the owner's `types.ts`, `*.types.ts` or `types/`. Use `logic/types/` for internal logic and local `types.ts` for a split Task. Use `import type` for type-only imports.

## Asynchronous code

- Use `async/await` for JS/TS scenarios and `try/catch/finally` for error handling and cleanup. Propagate failures. In code and tests, wait for the actual promise, event or state. Use `requestAnimationFrame` for a frame and `animation.finished` for completion. Handle skipped animations.

## File length

- Style-only files have no line limit. This includes stylesheets (CSS, CSS Modules, SCSS, Sass, Less), CSS-in-JS and JS/TS style modules such as `styles.ts`, `*Styles.ts` and files in `styles/`. Theme callbacks, style variants and `StyleSheet.create` count as styling. Never split or flag a style file solely for its length.
- Limit all other handwritten files, including documentation, to **120 lines** after formatting. Count comments and blank lines. A file that mixes styles with UI or application logic still has this limit, regardless of its name. Split by responsibility. Check documentation links and examples.

Split by responsibility. Recheck public calls and run the project formatter and static checks.

## Review examples

| Change | Expected boundary | Edge case |
| --- | --- | --- |
| Style-only file | A long stylesheet or `styles.ts` containing only `StyleSheet.create` and theme variants passes at any length | A handler, request or component implementation mixed into the file keeps it subject to the 120-line limit |
| Other handwritten files | 120 physical lines pass | A 121st line, even a blank line or comment, requires a meaningful split |
| Owned Boolean or external field | `isReady` and `setIsReady` inside the owner | Map `response.ok` locally. Keep the external field intact |
| Function signature | `save({ id, value })` uses a named type and `import type` | For a custom positional adapter, identify the external signature beside it |
