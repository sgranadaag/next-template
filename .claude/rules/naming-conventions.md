# Naming conventions

File suffixes signal the layer a file belongs to — never mix layers in one
file, and never drop the suffix.

| Suffix | Folder | Example |
| --- | --- | --- |
| `.component.tsx` | `components/**` | `button.component.tsx` |
| `.action.ts` | `actions/` | `example.action.ts` |
| `.selector.ts` | `selectors/` | `example.selector.ts` |
| `.slice.ts` | `slices/` | `example.slice.ts` |
| `.config.ts` | `config/api/` | `example.config.ts` |
| `.constant.ts` | `constants/slices/` (or other `constants/` subfolders) | `example.constant.ts` |
| `.types.ts` | `types/**` (mirrors the source tree) | `character.types.ts`, `requestInit.types.ts` |
| `.util.ts` | `utils/` | `url.util.ts` |
| `.error.ts` | `errors/` | `api.error.ts` |
| `.schema.ts` / `.schema.tsx` | `schemas/<entity>/` | reserved for form/table schemas — use `.tsx` only if it contains JSX |
| `.test.ts` / `.test.tsx` | `__tests__/**` (mirrors source path) | `example.slice.test.ts` |

Casing:

- **Component folders**: `camelCase` (first letter lowercase, e.g. `components/ui/button/`), file inside is `camelCase` + `.component.tsx` (e.g. `button.component.tsx`).
- **Everything else** (actions, selectors, slices, config, constants, utils, types): `camelCase` file name.
- **React component/function names**: `PascalCase` (`Button`, `Title`). Hooks are the exception — `camelCase` starting with `use` (`useAppDispatch`).
- **Entity naming**: singular for `types/services/<entity>/`, `config/api/`, `actions/`, `selectors/`, `slices/`, `constants/slices/` — the route/plural is only used for URL and list-page wording.

Redux naming:

- Async thunks (`createAsyncThunk`) and synchronous slice reducers are named in `SCREAMING_SNAKE_CASE` (`GET_CHARACTERS`, `GET_CHARACTER_DETAIL`, `CLEAR_SELECTED_CHARACTER`) — this is a deliberate departure from typical camelCase action-creator naming, kept consistent across every entity.
- A thunk's type string is never inlined in the action file — it comes from a constant in `constants/slices/<entity>.constant.ts` (`GET_CHARACTERS_ACTION = \`${SLICE_NAME}/GET_CHARACTERS\``).
- Selectors are `camelCase` and suffixed `Selector` (`charactersSelector`, `loadingSelector`, `selectedCharacterSelector`). Derived/computed selectors use `createSelector` and follow the same suffix (`characterDetailSelector`).
- Interfaces that describe a structural *contract* something must conform to (API config shape, request options, Redux state shape) are prefixed `I` (`IApiConfig`, `IApiOptions`, `IExampleState`). Plain domain data types and component props are **not** prefixed (`Character`, `ButtonProps`) — the `I` prefix signals "shape of a system, not a record."

Export pattern:

- Slices default-export the reducer (`export default exampleSlice.reducer`) and named-export their synchronous local reducers (`export const { CLEAR_SELECTED_CHARACTER } = exampleSlice.actions`). Register every slice's reducer in `slices/index.ts` as a named export matching the state key (`export { default as example } from "./example.slice"`).
- Actions export each thunk directly by its `SCREAMING_SNAKE_CASE` name — no default export, no grouping object.
- Selectors export one plain arrow function per top-level state field, plus any `createSelector`-memoized derived selectors — never export the raw state slice for a component to destructure itself.
- Components in `components/**` (`.component.tsx`) are `const` arrow functions with an explicit `ReactElement` return type, exported as named exports at the bottom of the file (not inline on the declaration):

  ```tsx
  const Button = ({ variant = "primary", ...props }: ButtonProps): ReactElement => {
    return <button {...props} />;
  };

  export { Button };
  ```
