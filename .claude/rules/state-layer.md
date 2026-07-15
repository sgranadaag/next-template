# State layer: React Context + `useReducer` (`stable/context`)

This is the **one rules file that differs between `stable/*` branches**.
[[folder-structure]], [[naming-conventions]], [[responsibility-layers]], and
[[testing]] describe the state layer only in the abstract, as a pluggable
concept with a fixed public contract; this file fills in the concrete shape
for this branch. A branch built on a different state manager (e.g.
`stable/redux`, using Redux Toolkit) replaces only this file — every other
rules file stays byte-for-byte the same, because the pipeline in
[[responsibility-layers]] doesn't change, only what implements one box in it.

## Files per entity

React Context + `useReducer` owns all domain state — no Redux, no
Zustand, no custom data-fetching hooks layer. One entity's state layer is
exactly three files, and there is no shared store file (each entity's
provider is independent):

| File | Suffix | Responsibility |
| --- | --- | --- |
| `context/<x>.context.tsx` | `.context.tsx` | Holds the `useReducer` call; exposes `camelCase` async functions (`fetchX`, `fetchXDetail`, `clearX`) that call `core/api.core.ts`'s `request()` with the entity's `config/api/<x>.config.ts` config, dispatching on start/success/error; exports the `<Entity>Provider` component and the `use<Entity>Context` hook — nothing else |
| `reducers/<x>.reducer.ts` | `.reducer.ts` | The pure reducer function + `initialState` for the entity, switching on the action-type enum from `types/context/<x>.types.ts` — no side effects, no `request`/`fetch` |
| `types/context/<x>.types.ts` | `.types.ts` (in `types/context/`, not `types/<entity>/`) | Declares the action-type enum (`<X>_ACTIONS`), the discriminated action union (`I<X>Action`, built from `IAction`), and the `I<Entity>Context` interface (`I<Entity>State` + the exposed action functions) |
| `types/context/context.types.ts` (once, shared) | `.types.ts` | The generic `IAction<TType, TPayload>` contract every entity's action union is built from — not per-entity, despite living in the same folder as each `<entity>.types.ts` |

`app/providers.tsx` composes every entity's provider once via a flat
`PROVIDERS_REGISTER` array reduced with `reduceRight` — adding a new
entity's provider is a one-line addition to that array, never new nested
JSX.

## Shared hook: `useAsyncDispatch`

Every entity's `fetch*` actions follow the same shape: dispatch a start
action, run an async call, dispatch a success action with its result, or
dispatch the entity's error action on failure. That dance lives in exactly
one place — `src/hooks/useAsyncDispatch.hook.ts` (aliased `@hooks/*`) —
instead of being re-typed per entity per action:

```ts
const runFetch = useAsyncDispatch<IExampleAction>(
  { type: EXAMPLE_ACTIONS.FETCH_START },
  { type: EXAMPLE_ACTIONS.FETCH_ERROR },
  dispatch
);

const fetchCharacters = useCallback(
  () => runFetch(EXAMPLE_ACTIONS.FETCH_CHARACTERS_SUCCESS, () => request<...>(...)),
  [runFetch]
);
```

`useAsyncDispatch<TAction>(startAction, errorAction, dispatch)` takes the
entity's start action and error action — both typed as `IAction<TAction["type"]>`
(the shared no-payload shape, so no dummy `payload` is needed even though
the entity's real `FETCH_ERROR` action carries one — only `errorAction.type`
is ever read; the real error message is computed per-call from whatever the
fetcher throws) — and its `dispatch`, and returns a generic
`runFetch(successType, fetcher)` function. Any entity's action union can be
plugged in here polymorphically, since the hook only depends on the shared
`IAction` contract, never a concrete entity's type. Every `context/<x>.context.tsx`
should build its `fetch*` actions on top of this instead of hand-rolling the
start/try/success/catch/error sequence again. This is the one piece of the
state layer that lives outside `context/`, `reducers/`, and `types/context/`,
because it's genuinely cross-entity rather than per-entity.

## Shared type: `IAction<TType, TPayload>`

`types/context/context.types.ts` exports the one contract every entity's
action union builds its members from — `IAction<Type>` for a no-payload
action, `IAction<Type, Payload>` for one that carries data:

```ts
export type IExampleAction =
  | IAction<EXAMPLE_ACTIONS.FETCH_START>
  | IAction<EXAMPLE_ACTIONS.FETCH_CHARACTERS_SUCCESS, Character[]>
  | IAction<EXAMPLE_ACTIONS.FETCH_ERROR, string>;
```

instead of hand-writing `{ type: X }` / `{ type: X; payload: Y }` per member.
A new entity's `types/context/<x>.types.ts` should import `IAction` from
`@shared/context/context.types` rather than redefining the shape.

## Public interface (what [[responsibility-layers]] calls "the state layer's public interface")

- **Read + write, both**: `use<Entity>Context()` — a single hook per entity that returns the current state spread together with its action functions (`{ ...state, fetchX, fetchXDetail, clearX }`).
- `use<Entity>Context` throws if called outside its provider — it never returns `undefined` and lets the caller guard against it.
- Pages/components never import from `reducers/` or `types/context/` directly, never call `useReducer`/`useContext` themselves for this entity's state, and never see the raw `dispatch` — only the named action functions the context exposes.

## Naming (extends [[naming-conventions]])

- Each entity gets exactly one `context/<entity>.context.tsx`, one `reducers/<entity>.reducer.ts`, and one `types/context/<entity>.types.ts` — no separate files for individual actions or selectors.
- The action-type enum is `PascalCase`-named (`EXAMPLE_ACTIONS`) with `SCREAMING_SNAKE_CASE` members (`FETCH_START`, `FETCH_CHARACTERS_SUCCESS`, `CLEAR_SELECTED_CHARACTER`) — a naming style carried over from this template's prior Redux action types. The reducer switches on `action.type` using these enum members, never raw string literals.
- Async operations exposed by the context are `camelCase` verbs (`fetchCharacters`, `fetchCharacterDetail`, `clearSelectedCharacter`).
- State-shape and context-shape interfaces are prefixed `I` (`IExampleState`, `IExampleContext`), per [[naming-conventions]]'s general rule — this branch also applies the prefix to the action union itself (`IExampleAction`), since it describes a structural contract (the discriminated union every dispatched action must conform to), not a plain data record.

## Export pattern

- `context/<entity>.context.tsx` named-exports the provider and the hook only (`export { ExampleProvider, useExampleContext }`) — the reducer, initial state, and action types stay out of this file entirely.
- `reducers/<entity>.reducer.ts` named-exports the reducer function and `initialState`; nothing else lives in this file.
- `types/context/<entity>.types.ts` named-exports the action enum, the action union type, and the `I<Entity>Context` interface.
- `app/providers.tsx` named-exports `Providers` only; `PROVIDERS_REGISTER` stays module-private.

## Testing (extends [[testing]])

- `reducers/<x>.reducer.ts` (`__tests__/reducers/<x>.reducer.test.ts`): call the reducer directly with plain action objects — no provider needed. Cover the initial state, every action in the entity's action union (loading/error toggling included), and the default branch returning the same state reference for an unrecognized action.
- `context/<x>.context.tsx` (`__tests__/context/<x>.context.test.tsx`): use `renderHook` from `@testing-library/react` with `wrapper: <XProvider>{children}</XProvider>`, mocking `global.fetch` the same way as the `core/api.core.ts` tests. Cover: the hook throwing when called outside its provider, the initial state, each exposed action's success path, the shared error path, and any synchronous "clear"-style action.
- `hooks/useAsyncDispatch.hook.ts` (`__tests__/hooks/useAsyncDispatch.hook.test.ts`): test in isolation with a `jest.fn()` dispatch and a minimal fake action union — don't route this through a real entity's context. Cover: start action dispatched first, success action dispatched with the fetcher's resolved payload, error action dispatched with a thrown `Error`'s message, and the generic fallback message for a non-`Error` throw.
- Every new entity gets: a reducer test and a context test, following the patterns above. `useAsyncDispatch` itself only needs one test suite, shared by every entity that uses it.

## Path aliases (this branch only)

`@context/*` → `src/context/*`, `@reducers/*` → `src/reducers/*`, `@hooks/*` → `src/hooks/*`. These are the only aliases that would need to change if this branch's state manager changed — every other alias in `tsconfig.json`/`jest.config.ts` is shared with every branch. Note that `types/context/<entity>.types.ts` still resolves through the shared `@shared/*` → `src/types/*` alias, not a dedicated one. Keep `tsconfig.json`'s `paths` and `jest.config.ts`'s `moduleNameMapper` in sync — see [[folder-structure]].
