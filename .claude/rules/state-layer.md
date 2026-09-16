# State layer: Redux Toolkit (`stable/redux`)

This is the **one rules file that differs between this template's
branches**. [[folder-structure]], [[naming-conventions]],
[[responsibility-layers]], [[styling]] and [[testing]] describe the state
layer only as a pluggable concept with a fixed public contract; this file
fills in the concrete shape for this branch. A branch on a different state
manager (`stable/context`, using React Context + `useReducer`; `main`, with
none) replaces this file and the state layer's own source files — nothing
else changes, because the flow in [[responsibility-layers]] doesn't.

## Files

Redux Toolkit (`@reduxjs/toolkit` + `react-redux`) owns all domain state.
One entity's state layer is:

| File | Responsibility |
| --- | --- |
| `constants/<entity>.constant.ts` | `SLICE_NAME` and one action-type string per thunk, so a type string is never inlined |
| `actions/<entity>.action.ts` | `createAsyncThunk`s that call `core/api.core.ts`'s `request()` with that service's config and an endpoint key |
| `slices/<entity>.slice.ts` | The entity's state via `createSlice`: what each thunk's pending/fulfilled/rejected does to it, plus any synchronous local reducer |
| `selectors/<entity>.selector.ts` | Reading that state back out **and formatting it for the screen** — see below |
| `slices/index.ts` | Re-exports every slice's reducer under its state key |
| `store.ts` | `configureStore`, the `RootState`/`AppDispatch` types and the typed `useAppDispatch` hook |
| `types/<entity>/<entity>.types.ts` | The entity's domain types and its state shape (`I<Entity>State`) |

Register every new slice in `slices/index.ts`
(`export { default as example } from "./example.slice";`).
`app/providers.tsx` wraps the tree once in `<Provider store={store}>`.

## What the state holds

The slice stores what the service sent, as it sent it. Formatting it for a
screen is the selector's job and shaping what goes back out is the adapter's
— see [[responsibility-layers]]. A slice never imports `adapters/`,
`selectors/` or anything that renders.

## Public interface

- **Read**: `useSelector(<x>Selector)`, with the selector imported from
  `selectors/<entity>.selector.ts`.
- **Write**: `useAppDispatch()` — never the untyped `useDispatch` — plus a
  thunk from `actions/<entity>.action.ts`, or a synchronous action exported
  by the slice.
- Pages and components never import from `slices/` except a synchronous
  action, never build an action-type string by hand, and never touch
  `store.ts` beyond `useAppDispatch`.

## Selectors as formatters

A selector is where service data becomes screen data:

- One plain selector per state field a component actually reads
  (`charactersSelector`, `loadingSelector`, `errorSelector`).
- Anything derived — picking fields, combining them, computing a label —
  is a `createSelector` memoized selector, so the work happens once per
  state change instead of once per render.
- A component that needs a different shape asks for another selector; it
  does not map, filter or reduce in its own body.
- A selector that would need an argument is a factory returning the
  selector, so components never import `RootState` to write one inline.

## Dispatching from a component

A component dispatches the thunk directly — `dispatch(GET_THINGS())` — with
no wrapper hook in between, and reads pending/error back through that
entity's selectors, rendering whatever feedback it needs. What it sends is
built by an adapter, never inline.

A component that fetches on mount guards the effect with what the state
already holds (`if (!items.length) dispatch(...)`) and lists that value in
the dependency array — never `loading`, which would refetch on every
failure.

## Naming and exports

- Thunks and synchronous reducers: `SCREAMING_SNAKE_CASE` (`GET_CHARACTERS`,
  `CLEAR_SELECTED_CHARACTER`), kept consistent across every entity.
- Slices default-export their reducer and named-export their synchronous
  actions; actions export each thunk by name; selectors export one function
  per value a component reads.

## Testing

`actions/`, `slices/` and `selectors/` are persistence and state wiring:
they get no test of their own — see [[testing]].

## Path aliases (this branch only)

`@store`, `@slices/*`, `@actions/*`, `@selectors/*`. These are the only
aliases that change with the state manager; every other one is shared by
every branch. Keep `tsconfig.json` and `jest.config.ts` in sync — see
[[folder-structure]].
