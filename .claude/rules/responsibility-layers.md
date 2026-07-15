# Responsibility layers

Redux Toolkit owns all domain state — there is no Context/`useReducer` layer
and no custom data-fetching hooks in this template. Each layer only talks to
the one directly below it — never skip a layer, never call sideways.

```
page.tsx  →  dispatch(action)  →  actions/<x>.action.ts  →  core/api.core.ts (request)  →  backend
   ↑                                                                                             │
   └── useSelector(selector) ← selectors/<x>.selector.ts ← slices/<x>.slice.ts (extraReducers) ───┘
```

| Layer | Responsibility | Must NOT do |
| --- | --- | --- |
| `app/**/page.tsx` | `"use client"`; dispatch thunks via `useAppDispatch()` (typically in `useEffect`), read state via `useSelector` + a selector, compose presentational components | Call `request`/`fetch` directly; hold business state in local `useState`; shape/derive response data inline (that belongs in a selector) |
| `actions/<x>.action.ts` | Define `createAsyncThunk`s that call `core/api.core.ts`'s `request()`, passing the entity's `config/api/<x>.config.ts` config and an endpoint key | Touch Redux state directly; import selectors; contain UI or routing logic |
| `slices/<x>.slice.ts` | Own the domain's state via `createSlice`; react to its own thunks' `fulfilled` via `extraReducers` `.addCase`, and to loading/error via the generic `isPending`/`isFulfilled`/`isRejected` matchers | Call `request`/`fetch`; contain UI; know about routes or other entities |
| `selectors/<x>.selector.ts` | Read slice state back out; use `createSelector` for anything derived/computed | Mutate state; call `request`/`fetch`; import actions |
| `config/api/<x>.config.ts` | Declare `baseUrl` + `endpoints` (`IApiConfig`) — a plain data object | Contain functions, conditionals, or any logic |
| `core/api.core.ts` (`request`) | The **only** place `fetch` is called: resolves `config.endpoints[method][key]`, merges query params or JSON body, sets headers, maps failures to `ApiError` | Know about any specific entity, endpoint name, or config instance |

Presentational components (`components/ui/**`) receive data and callbacks as
props only — they never import an action, selector, or `useDispatch`/`useSelector`.
If a component needs live data, that wiring happens in the page, not the component.

When adding a new entity, implement every layer before wiring the page —
skipping one (e.g. calling `request` straight from a page, or a component
reaching into the store itself) is the most common review finding in this
codebase; see [[folder-structure]] for the exact file list per layer.
