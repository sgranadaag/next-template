# State layer: Redux Toolkit (`stable/redux`)

This is the **one rules file that differs between `stable/*` branches**.
[[folder-structure]], [[naming-conventions]], [[responsibility-layers]], and
[[testing]] describe the state layer only in the abstract, as a pluggable
concept with a fixed public contract; this file fills in the concrete shape
for this branch. A branch built on a different state manager (e.g.
`stable/context`, using React Context + `useReducer`) replaces only this
file — every other rules file stays byte-for-byte the same, because the
pipeline in [[responsibility-layers]] doesn't change, only what implements
one box in it.

## Files per entity

Redux Toolkit (`@reduxjs/toolkit` + `react-redux`) owns all domain state.
One entity's state layer is four files, plus one store file shared by every
entity:

| File | Suffix | Responsibility |
| --- | --- | --- |
| `actions/<x>.action.ts` | `.action.ts` | `createAsyncThunk`s that call `core/api.core.ts`'s `request()`, passing the entity's `config/api/<x>.config.ts` config and an endpoint key |
| `slices/<x>.slice.ts` | `.slice.ts` | Owns the domain's state via `createSlice`; reacts to its own thunks' `fulfilled` via `extraReducers` `.addCase`, and to loading/error via the generic `isPending`/`isFulfilled`/`isRejected` matchers |
| `selectors/<x>.selector.ts` | `.selector.ts` | Reads slice state back out; `createSelector` for anything derived/computed |
| `constants/slices/<x>.constant.ts` | `.constant.ts` | `SLICE_NAME` + action-type strings, so a thunk's type string is never inlined in the action file |
| `store.ts` (once, shared) | — | `configureStore`, `RootState`/`AppDispatch` types, the typed `useAppDispatch` hook |

Register every new slice's reducer in `slices/index.ts` as a named export
matching the state key (`export { default as example } from "./example.slice"`).
`app/providers.tsx` wraps the tree once in `<Provider store={store}>`.

## Public interface (what [[responsibility-layers]] calls "the state layer's public interface")

- **Read**: `useSelector(selector)`, with a selector imported from `selectors/<x>.selector.ts`.
- **Write**: `useAppDispatch()` (never the untyped `useDispatch` from `react-redux`) + a thunk from `actions/<x>.action.ts`, or a local synchronous action exported from the slice.
- Pages/components never import from `slices/` directly, never construct an action-type string by hand, and never touch `store.ts` beyond the `useAppDispatch`/`useSelector` pair.

## Naming (extends [[naming-conventions]])

- Async thunks and synchronous slice reducers: `SCREAMING_SNAKE_CASE` (`GET_CHARACTERS`, `GET_CHARACTER_DETAIL`, `CLEAR_SELECTED_CHARACTER`) — a deliberate departure from typical camelCase action-creator naming, kept consistent across every entity.
- Selectors: `camelCase`, suffixed `Selector` (`charactersSelector`, `loadingSelector`, `selectedCharacterSelector`). Derived/computed selectors use `createSelector` and follow the same suffix (`characterDetailSelector`).
- State-shape interfaces are prefixed `I` (`IExampleState`), per [[naming-conventions]]'s general rule.

## Export pattern

- Slices default-export the reducer (`export default exampleSlice.reducer`) and named-export their synchronous local reducers (`export const { CLEAR_SELECTED_CHARACTER } = exampleSlice.actions`).
- Actions export each thunk directly by its `SCREAMING_SNAKE_CASE` name — no default export, no grouping object.
- Selectors export one plain arrow function per top-level state field, plus any `createSelector`-memoized derived selectors — never export the raw state slice for a component to destructure itself.

## Testing (extends [[testing]])

- `slices/<x>.slice.ts`: call the default-exported reducer directly with plain action objects — no store needed. Cover the initial state, each `extraReducers` `.addCase` (thunk `.fulfilled`), the generic `isPending`/`isFulfilled`/`isRejected` matcher behavior, and any local synchronous reducers.
- `selectors/<x>.selector.ts`: build a minimal fake `RootState` object and assert each plain selector reads the right field; assert memoized (`createSelector`) selectors against both a populated and an empty/null state.
- `actions/<x>.action.ts`: `jest.mock("@core/api.core")` and assert each thunk calls `request` with the expected config/method/endpoint-key/options, by invoking the thunk directly as `thunk()(dispatch, getState, undefined)` — no real store required.
- Every new entity gets: an actions test, a slice test, and a selectors test.

## Path aliases (this branch only)

`@store` → `src/store.ts`, `@slices/*` → `src/slices/*`, `@actions/*` → `src/actions/*`, `@selectors/*` → `src/selectors/*`. These four are the only aliases that would need to change if this branch's state manager changed — every other alias in `tsconfig.json`/`jest.config.ts` is shared with every branch. Keep `tsconfig.json`'s `paths` and `jest.config.ts`'s `moduleNameMapper` in sync — see [[folder-structure]].
