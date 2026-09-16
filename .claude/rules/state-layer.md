# State layer: React Context + `useReducer` (`stable/context`)

This is the **one rules file that differs between this template's
branches**. [[folder-structure]], [[naming-conventions]],
[[responsibility-layers]], [[styling]] and [[testing]] describe the state
layer as a pluggable concept with a fixed contract; this file fills in the
concrete shape for this branch. A branch on a different state manager
(`stable/redux`, using Redux Toolkit; `main`, with none) replaces this file
and the state layer's own source files — nothing else changes, because the
flow in [[responsibility-layers]] doesn't.

Here, **React Context + `useReducer` replaces the whole state layer**: no
Redux, no store, no external dependency. One entity's state lives in one
provider, and the reducer beside it is the only place that changes it.

## Files

| File | Responsibility |
| --- | --- |
| `constants/<entity>.constant.ts` | The entity's action-type enum, `<ENTITY>_ACTIONS` — the reducer and the context both branch on its members, never on a raw string |
| `reducers/<entity>.reducer.ts` | The pure reducer and its `initialState`. No side effects, no `request`/`fetch` |
| `context/<entity>.context.tsx` | The `useReducer` call, the actions it exposes, the provider and the `use<Entity>Context` hook — and the only place that calls `request()` for this entity |
| `context/useAsyncDispatch.hook.ts` (once, shared) | The start → fetch → success-or-error sequence every async action repeats |
| `selectors/<entity>.selector.ts` | Reading that state back out **and formatting it for the screen** |
| `types/context/context.types.ts` (once, shared) | The generic `IAction<TType, TPayload>` contract every action union is built from |
| `types/context/<entity>.types.ts` | The action union (`I<Entity>Action`) and the context shape (`I<Entity>Context`) |
| `types/<entity>/<entity>.types.ts` | The entity's domain types and its state shape (`I<Entity>State`) |
| `app/providers.tsx` | Composes every provider once, through `PROVIDERS_REGISTER` |

## Public interface

- **Read**: `use<Entity>Context().state`, always through a selector —
  `charactersSelector(state)`, never `state.characters` at the call site.
- **Write**: the named actions the context exposes (`fetchCharacters`,
  `clearSelectedCharacter`). A component never sees `dispatch`.
- `use<Entity>Context` throws when called outside its provider, so a caller
  never has to guard against `undefined`.
- Components never import `reducers/`, never call `useReducer` or
  `useContext` for that state themselves, and never build an action object
  by hand.

## `useAsyncDispatch`

Every async action repeats the same three steps, so they live in one place:

```ts
const runFetch = useAsyncDispatch<IExampleAction>(
  EXAMPLE_ACTIONS.FETCH_START,
  EXAMPLE_ACTIONS.FETCH_ERROR,
  dispatch
);

const fetchCharacters = useCallback(
  () => runFetch(EXAMPLE_ACTIONS.FETCH_CHARACTERS_SUCCESS, () => request(...)),
  [runFetch]
);
```

It takes the **action types**, not action objects: a type is a string, so
the hook's identity stays stable across renders and the `useCallback`s built
on it do too. An action object rebuilt on every render would give every
effect that depends on a `fetch*` function a new dependency each time, and
the effect would fire in a loop.

Any entity plugs in: the hook only knows the shared `IAction` contract, and
dispatches the entity's own error action with the thrown message, or
`DEFAULT_ERROR_MESSAGE` when what was thrown is not an `Error`.

## Adding an entity

1. Its action-type enum in `constants/<entity>.constant.ts`.
2. Its state shape in `types/<entity>/<entity>.types.ts`, its action union
   and context shape in `types/context/<entity>.types.ts`.
3. Its reducer and `initialState`.
4. Its context: the provider, the actions and the hook.
5. Its selectors.
6. One line in `PROVIDERS_REGISTER`.

## Naming and exports

- The action-type enum is `SCREAMING_SNAKE_CASE`, named plural for the set,
  string-valued, with `SCREAMING_SNAKE_CASE` members.
- The actions the context exposes are `camelCase` verbs (`fetchCharacters`).
- `I` prefixes the state, the context and the action union
  (`IExampleState`, `IExampleContext`, `IExampleAction`) — each describes
  the shape of a system, not a record.
- `context/<entity>.context.tsx` exports the provider and the hook, nothing
  else; `reducers/` exports the reducer and `initialState`;
  `app/providers.tsx` exports `Providers` only, with `PROVIDERS_REGISTER`
  module-private.

## Testing

The state layer gets no test of its own — see [[testing]]. It is exercised
through the components that read it.

## Path aliases (this branch only)

`@context/*`, `@reducers/*` and `@selectors/*`. These are the only aliases
that change with the state manager; every other one is shared by every
branch. Keep `tsconfig.json` and `jest.config.ts` in sync — see
[[folder-structure]].
