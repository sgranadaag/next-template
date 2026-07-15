# Responsibility layers

Communication only ever flows one direction, through one fixed pipeline.
This pipeline — not any particular state manager — is the invariant that
holds across every `stable/*` branch:

```
UI (page.tsx / component)
   │  calls the state layer's public actions — never fetch/request directly
   ▼
State layer                      (owns one entity's domain state; concrete
   │  calls request() with an                shape defined in [[state-layer]] —
   │  entity's config/api config              Redux, Context+useReducer,
   ▼                                          Zustand, whatever this branch uses)
core/api.core.ts (request)
   │  the only place fetch is ever called
   ▼
Backend
   │  response comes back
   ▼
State layer updates its owned state
   │  React re-renders whatever reads that state
   ▼
UI reacts to the new state
```

| Layer | Responsibility | Must NOT do |
| --- | --- | --- |
| `app/**/page.tsx` + `components/**` | Read state and trigger actions exclusively through the state layer's public interface; compose presentational components | Call `request`/`fetch` directly; hold business state in local `useState`; shape/derive response data inline; reach into the state layer's internals (its dispatch mechanism, store, reducer, or setter) directly |
| **State layer** (concrete shape in [[state-layer]]) | Own one entity's domain state; expose a read interface and an action interface to the UI; call `core/api.core.ts`'s `request()`, passing that entity's `config/api/<x>.config.ts`; translate the request's pending/success/error into state | Call `request`/`fetch` from a component instead of itself; leak its internal update mechanism to the UI; contain UI or routing logic; know about another entity's state |
| `config/api/<x>.config.ts` | Declare `baseUrl` + `endpoints` (`IApiConfig`) — a plain data object | Contain functions, conditionals, or any logic |
| `core/api.core.ts` (`request`) | The **only** place `fetch` is called: resolves `config.endpoints[method][key]`, merges query params or JSON body, sets headers, maps failures to `ApiError` | Know about any specific entity, endpoint name, config instance, or state manager |

Presentational components (`components/ui/**`) receive data and callbacks as
props only — they never call into the state layer themselves. If a component
needs live data, that wiring happens in the page, not the component.

What's fixed across branches: the state layer is the *only* thing standing
between the UI and the network, its internal update mechanism is never
exposed past its own public interface, and every layer only talks to the
one directly below it — never skip a layer, never call sideways. What's
swappable is how the state layer is internally built. See [[state-layer]]
for this branch's concrete files/exports, and [[folder-structure]] for
where they live.

Every provider used by the app is registered once in `app/providers.tsx`
(via `PROVIDERS_REGISTER`, composed with `reduceRight`), not re-created per
page. Adding a new entity's provider is a one-line addition to that array.

When adding a new entity, implement every layer before wiring the page —
skipping one (e.g. calling `request` straight from a page, or a component
reaching into the state layer's internals) is the most common review
finding in this codebase.
