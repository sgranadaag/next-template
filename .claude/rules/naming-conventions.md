# Naming conventions

File suffixes signal the layer a file belongs to — never mix layers in one
file, and never drop the suffix.

| Suffix | Folder | Example |
| --- | --- | --- |
| `.component.tsx` | `common/**`, `app/**/_components/` | `button.component.tsx` |
| `.hoc.tsx` | `common/hocs/` | `withBaseClass.hoc.tsx` |
| `.hook.ts` | `common/hooks/` | `useScrollToTop.hook.ts` |
| `.schema.ts` | `schemas/` | `navigation.schema.ts` — data, never JSX |
| `.adapter.ts` | `adapters/` | `<entity>.adapter.ts` |
| `.selector.ts` | `selectors/` | `example.selector.ts` |
| `.action.ts` / `.slice.ts` | the state layer | see [[state-layer]] |
| `.config.ts` | `config/api/` | named for the backend service, not the entity |
| `.constant.ts` | `constants/` | `example.constant.ts` |
| `.error.ts` | `errors/` | `api.error.ts` |
| `.util.ts` | `utils/` | `dom.util.ts` |
| `.types.ts` | `types/**` | `button.types.ts` |
| `.mock.ts` | `__tests__/mocks/**` | `character.mock.ts` |
| `.test.ts` / `.test.tsx` | `__tests__/**` | `button.test.tsx` — **no layer suffix**, see [[testing]] |

## Casing

- **Files**: `camelCase` plus the suffix, everywhere.
- **React components and HOC-wrapped results**: `PascalCase` (`Button`,
  `Header`). Hooks are `camelCase` starting with `use`; HOCs are `camelCase`
  starting with `with`, and set a `displayName` on what they return so
  DevTools and test output name the wrapper.
- **Schemas, constants and any other fixed value**: `SCREAMING_SNAKE_CASE`
  (`NAVIGATION_SCHEMA`, `DEFAULT_ERROR_MESSAGE`). A mock follows the same
  casing, suffixed `_MOCK`.
- **Selectors**: `camelCase` suffixed `Selector` (`charactersSelector`).
- **Adapters**: `camelCase` starting with `to`, named for what they produce
  (`toCharacterPayload`).
- **Entity naming**: singular for `types/<entity>/`, `constants/`,
  `adapters/` and `selectors/`; the plural belongs to URLs and list wording.
- **Interfaces that describe the shape of a system** (an API config, request
  options, a state shape) are prefixed `I` (`IApiConfig`, `IExampleState`).
  Domain data and component props are not (`Character`, `ButtonProps`).

## Enum, constant, or schema

| Shape | Use it when | Example |
| --- | --- | --- |
| **Enum** | The value is one of a closed set the code branches on or stores | `SESSION_STEPS` |
| **Constant** | The value stands alone, with no siblings it is chosen among | `DEFAULT_ERROR_MESSAGE` |
| **Schema** | It is content a component renders — text and structure | `NAVIGATION_SCHEMA` |

Enums are `SCREAMING_SNAKE_CASE`, named plural for the set, always
string-valued, and live in `constants/<entity>.constant.ts`. They are the
single source of truth: never a parallel string union describing the same
set, and production code compares members, never the bare string.

## Export pattern

- Components, HOCs and hooks are `const` arrow functions with an explicit
  return type, named-exported at the bottom of the file:

  ```tsx
  const Button = ({ variant = "primary", ...props }: ButtonProps): ReactElement => {
    return <button {...props} />;
  };

  export { Button };
  ```
- Schemas, constants, adapters, selectors, utils, configs and errors export
  named bindings only. No default exports, except where Next.js requires one
  (`page.tsx`, `layout.tsx`) or where [[state-layer]] does.

## Hook call order inside a component

1. External data: route params, the state layer's read hooks, any custom
   data hook.
2. Local state: `useState`, `useReducer`.
3. Refs.
4. Derived values: `useMemo`, `useCallback`.
5. Effects, last — their dependency arrays are built from everything above.
6. Plain `const`s and handlers, then the early returns, then the JSX.

## Language

Names are English everywhere: folders, files, components, variables, CSS
classes, types. User-facing copy follows the content language declared in
`CLAUDE.md`. The one exception is a field name that is part of an external
API's wire contract, which keeps that contract's spelling — those live only
in adapters and payload types.

## Comments in `src/`

The default is none. Names, small functions and these rules carry the
context instead; a decision worth explaining is a convention, and belongs in
a rules file where the next person will look for it.

Three exceptions, and they are the whole list:

1. **A pragma the tooling reads** (`eslint-disable-next-line`,
   `@ts-expect-error`) — it changes what the linter or compiler does.
2. **A JSDoc block on every exported function in `utils/`**: one line on what
   it does, `@param` per parameter, `@returns`, and `@throws` when it throws.
   A util is called from anywhere, so its contract can't be inferred from
   its surroundings.
3. **A one-line note in `adapters/` or `schemas/`** recording an external
   fact — a field the service spells oddly, a value it requires verbatim.
   State the fact, not the reasoning.
