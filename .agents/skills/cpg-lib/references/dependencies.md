# Who can use a library?

Read when the task adds a second public entry to a library. Use the narrowest public operation compatible with the caller: a plain function, an instance factory or a framework binding. A caller that receives an instance uses its methods without importing the factory.

- A Task calls a plain operation that works without React, a mounted View or the DOM.
- A Presenter or hook starts a plain operation or uses a React binding. The provider protocol stays inside the library.
- The application entry point chooses a provider, configures an instance and arranges disposal.

## Separate public entries when callers have different runtimes

A map and a Task need plain operations. Several forms also want a React binding. The app creates the provider and passes it to the factory.

```text
src/lib/location/
├── index.ts
├── react.ts
├── core/
│   ├── createLocation.ts
│   └── types.ts
└── adapters/
    ├── providers/createRoadLookup.ts
    └── react/useCurrentAddress.ts
```

`index.ts` exports `createLocation`, `createRoadLookup` and the `Address` and `LocationService` types. `react.ts` exports `useCurrentAddress`, which accepts a configured service. This keeps `~/lib/location` usable without React. A library used only by React has a single entry.

## Follow imports separately from calls

Each arrow below means “imports”. Use relative paths inside a library, including for types.

```text
App entry → ~/lib/location → ./core/createLocation
                           → ./adapters/providers/createRoadLookup
Presenter → ~/lib/location/react → ./adapters/react/useCurrentAddress
Provider adapter → ../../core/types (type import)
```

At runtime `getCurrentAddress` calls the injected `lookup`. The core imports neither a provider adapter nor the application's entry. A callback or a returned value introduces no reverse import.

- Application code imports `Address` from `~/lib/location`. `~/lib/location/core/types` stays private, even for `import type`.
- Inside the library avoid its own `index.ts`. Keep raw payloads and private converters out of the public interface.
- The library never imports a page, Presenter, application Store or environment file. Pass a value or a narrow reader instead.
