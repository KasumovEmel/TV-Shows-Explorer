---
name: cpg-project-setup
description: Set up or migrate a TypeScript 7 project with pnpm. Configure Rsbuild or direct Rspack for a React browser app, including scripts, ~/ alias setup and migration, and build verification. Use only for explicit project tooling requests.
---

# Set up a TypeScript 7 project

Change only the requested tools. For an existing app, inspect the workspace root, package manager pin, lockfile, inherited TypeScript settings, entry points, plugins, scripts and CI. Preserve working settings outside the request. Use the templates below only for a new React browser app.

## Package manager

Use Node.js 24 and pnpm 12 for a new app. Check `node --version` and `pnpm --version`. If pnpm is missing, follow the [pnpm installation guide](https://pnpm.io/installation). Run `pnpm init` only in a new package without a manifest. Set the root package.json field `packageManager` to `pnpm@` followed by the exact installed version.

In a workspace, keep one root lockfile and run app commands in the target package. For a requested migration from npm or Yarn, run `pnpm import` at the root before removing the old lockfile. Verify the new lockfile and update CI, containers and developer commands together. Preserve unrelated workspaces.

## TypeScript 7

Install the compiler in the package that runs type checks.

```sh
pnpm add -D -E typescript@7
pnpm exec tsc --version
```

Confirm the local compiler reports 7.x. Add a `typecheck` script running `tsc --noEmit` for a single browser app. Keep existing project reference builds and declaration output for libraries. Enable strict checking on client and server. Check inherited options with `pnpm exec tsc --showConfig`.

For a new React client, copy [tsconfig.json](assets/tsconfig.json) to the app root. The [paths setting](https://www.typescriptlang.org/tsconfig/paths.html) maps `~/*` to `./src/*`. Configure the same resolution in the bundler and any separate test runner. Use each package's own source root. For a server, check runtime resolution separately and keep the server's own module and library settings.

## Set up or migrate `~/`

For an alias-only request, keep the current toolchain and dependencies. In each package, resolve `~/*` against its own `./src/*`. Both build templates set `resolve.alias["~"]` to an absolute source directory. Use the package root when a shared config lives elsewhere.

1. Inspect inherited paths, bundler aliases, test mocks, test runner settings and runtime loaders. Preserve any previous meaning of `~` before assigning it to the source root.
2. Resolve each old specifier to its target before changing it. For example, `@components/OrderCard` may become `~/app/components/OrderCard`. Keep local paths relative and package names intact. Include type imports, re-exports, dynamic imports and generators.
3. Check resolution in the compiler, build, tests and running app. TypeScript paths alone do not rewrite emitted JavaScript. Remove obsolete mappings only after all consumers have moved. Report any remaining unresolved paths.

## React browser app

For a new app, install React and its types. Copy [index.tsx](assets/index.tsx) and [App.tsx](assets/App.tsx) into `src/`. Keep React `StrictMode` enabled. Preserve existing application code when migrating.

```sh
pnpm add -E react@19 react-dom@19
pnpm add -D -E @types/react@19 @types/react-dom@19
```

Choose one build path. Preserve the existing one unless the user requests a switch.

### Rsbuild

Use [Rsbuild](https://rsbuild.rs/guide/start/quick-start) for a new app by default. It runs Rspack internally. Copy [rsbuild.config.mjs](assets/rsbuild.config.mjs) to the app root. Set `dev` to `rsbuild dev` and `build` to `rsbuild build`.

```sh
pnpm add -D -E @rsbuild/core@2 @rsbuild/plugin-react@2
```

### Direct Rspack

Use [Rspack CLI](https://rspack.rs/guide/start/quick-start) for a project that manages loaders and plugins directly. Copy [rspack.config.mjs](assets/rspack.config.mjs) and [index.html](assets/index.html) to the app root. Set `dev` to `rspack serve` and `build` to `rspack build`.

```sh
pnpm add -D -E @rspack/core@2 @rspack/cli@2 @rspack/dev-server@2
```

## Verify

1. Run `pnpm install --frozen-lockfile` from the workspace root after updating the lockfile.
2. Run `pnpm typecheck`, `pnpm build` and existing tests for the target package. Check a real aliased import in both the compiler and bundler (the starter uses `~/App`).
3. Run `pnpm dev`, open the printed URL and verify the app renders. The starter displays “Project ready”. Stop the temporary server.
4. Report versions, changed files, checks and remaining errors. Leave formatting and linting configuration untouched.
