# Responsibility layers

React Context + `useReducer` owns all domain state — there is no Redux store
and no separate actions/selectors/slices files. Each entity's state layer is
split across three files: a reducer, a context, and a types file. Each layer
only talks to the one directly below it — never skip a layer, never call
sideways.

```
page.tsx  →  useExampleContext()  →  context/<x>.context.tsx (async fns, dispatch)  →  reducers/<x>.reducer.ts
                                                    │                                            │
                                                    └──────────────→ core/api.core.ts (request) ─┘  →  backend
```

| Layer | Responsibility | Must NOT do |
| --- | --- | --- |
| `app/**/page.tsx` | `"use client"`; read state and call actions via `use<Entity>Context()` (typically triggering fetches in `useEffect`), compose presentational components | Call `request`/`fetch` directly; hold business state in local `useState`; shape/derive response data inline (that belongs in the reducer) |
| `context/<x>.context.tsx` | Hold the `useReducer` call; expose `camelCase` async functions (`fetchX`, `fetchXDetail`, `clearX`) that call `core/api.core.ts`'s `request()` with the entity's `config/api/<x>.config.ts` config, dispatching on start/success/error; export the provider and a `use<Entity>Context` hook | Call `request`/`fetch` from a component; leak the raw `dispatch`; contain UI or routing logic; define the reducer inline (that's `reducers/<x>.reducer.ts`'s job) |
| `reducers/<x>.reducer.ts` | Pure reducer function + `initialState` for the entity, switching on the `EXAMPLE_ACTIONS`-style enum from `types/context/<x>.types.ts` | Call `request`/`fetch`; contain UI; know about routes or other entities |
| `types/context/<x>.types.ts` | Declare the action union, the action-type enum, and the `I<Entity>Context` interface | Contain implementation logic |
| `config/api/<x>.config.ts` | Declare `baseUrl` + `endpoints` (`IApiConfig`) — a plain data object | Contain functions, conditionals, or any logic |
| `core/api.core.ts` (`request`) | The **only** place `fetch` is called: resolves `config.endpoints[method][key]`, merges query params or JSON body, sets headers, maps failures to `ApiError` | Know about any specific entity, endpoint name, or config instance |

Presentational components (`components/ui/**`) receive data and callbacks as
props only — they never call `use<Entity>Context` themselves.
If a component needs live data, that wiring happens in the page, not the component.

Every provider used by the app is registered once in `app/providers.tsx`
(via `PROVIDERS_REGISTER`, composed with `reduceRight`), not re-created per
page. Adding a new entity's provider is a one-line addition to that array.

When adding a new entity, implement every layer before wiring the page —
skipping one (e.g. calling `request` straight from a page, or inlining the
reducer inside the context file) is the most common review finding in this
codebase; see [[folder-structure]] for the exact file list per layer.
