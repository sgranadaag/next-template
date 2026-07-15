# Naming conventions

File suffixes signal the layer a file belongs to — never mix layers in one
file, and never drop the suffix.

| Suffix | Folder | Example |
| --- | --- | --- |
| `.component.tsx` | `components/**` | `button.component.tsx` |
| `.context.tsx` | `context/` | `example.context.tsx` — the provider component and the `use<Entity>Context` hook only |
| `.reducer.ts` | `reducers/` | `example.reducer.ts` — the `useReducer` reducer function and its `initialState`, nothing else |
| `.config.ts` | `config/api/` | `example.config.ts` |
| `.constant.ts` | `constants/` | `api.constants.ts` |
| `.types.ts` | `types/**` (mirrors the source tree) | `character.types.ts`, `requestInit.types.ts`, `types/context/example.types.ts` |
| `.util.ts` | `utils/` | `url.util.ts` |
| `.error.ts` | `errors/` | `api.error.ts` |
| `.schema.ts` / `.schema.tsx` | `schemas/<entity>/` | reserved for form/table schemas — use `.tsx` only if it contains JSX |
| `.test.ts` / `.test.tsx` | `__tests__/**` (mirrors source path) | `example.context.test.tsx`, `example.reducer.test.ts` |

Casing:

- **Component folders**: `camelCase` (first letter lowercase, e.g. `components/ui/button/`), file inside is `camelCase` + `.component.tsx` (e.g. `button.component.tsx`).
- **Everything else** (context, reducers, config, constants, utils, types): `camelCase` file name.
- **React component/function names**: `PascalCase` (`Button`, `Title`). Hooks are the exception — `camelCase` starting with `use` (`useExampleContext`).
- **Entity naming**: singular for `types/<entity>/`, `config/api/`, `context/`, `reducers/` — the route/plural is only used for URL and list-page wording.

Context naming:

- Each entity's state layer is split across exactly three files: `context/<entity>.context.tsx` (provider + `use<Entity>Context` hook), `reducers/<entity>.reducer.ts` (the reducer + `initialState`), and `types/context/<entity>.types.ts` (the action union, the `I<Entity>Context` interface, and the action-type enum) — no Redux, no separate actions/selectors/slices files.
- Action types are a `PascalCase`-named enum (`EXAMPLE_ACTIONS`) whose members are `SCREAMING_SNAKE_CASE` (`FETCH_START`, `FETCH_CHARACTERS_SUCCESS`, `CLEAR_SELECTED_CHARACTER`) — a naming style carried over from the previous Redux action types. The reducer switches on `action.type` using these enum members, never raw string literals.
- Async operations exposed by the context are `camelCase` verbs (`fetchCharacters`, `fetchCharacterDetail`, `clearSelectedCharacter`) — never expose the raw `dispatch` from a provider.
- `use<Entity>Context` throws if called outside its provider — don't return `undefined` and let callers guard against it themselves.
- Interfaces that describe a structural *contract* something must conform to (API config shape, request options, context state shape) are prefixed `I` (`IApiConfig`, `IApiOptions`, `IExampleState`, `IExampleContext`). Plain domain data types and component props are **not** prefixed (`Character`, `ButtonProps`) — the `I` prefix signals "shape of a system, not a record."

Export pattern:

- `context/<entity>.context.tsx` named-exports the provider and the hook only (`export { ExampleProvider, useExampleContext }`).
- `reducers/<entity>.reducer.ts` named-exports the reducer function and `initialState`; nothing else lives in this file.
- `types/context/<entity>.types.ts` named-exports the action union type, the `I<Entity>Context` interface, and the action enum.
- Components in `components/**` (`.component.tsx`) are `const` arrow functions with an explicit `ReactElement` return type, exported as named exports at the bottom of the file (not inline on the declaration):

  ```tsx
  const Button = ({ variant = "primary", ...props }: ButtonProps): ReactElement => {
    return <button {...props} />;
  };

  export { Button };
  ```
