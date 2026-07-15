# Naming conventions

File suffixes signal the layer a file belongs to — never mix layers in one
file, and never drop the suffix. This table covers only the layers that are
identical on every branch; the state layer's own suffix(es) and export
pattern are defined in [[state-layer]].

| Suffix | Folder | Example |
| --- | --- | --- |
| `.component.tsx` | `components/**` | `button.component.tsx` |
| `.config.ts` | `config/api/` | `example.config.ts` |
| `.constant.ts` | `constants/` | `api.constants.ts` |
| `.types.ts` | `types/**` (mirrors the source tree) | `character.types.ts`, `requestInit.types.ts` |
| `.util.ts` | `utils/` | `url.util.ts` |
| `.error.ts` | `errors/` | `api.error.ts` |
| `.schema.ts` / `.schema.tsx` | `schemas/<entity>/` | reserved for form/table schemas — use `.tsx` only if it contains JSX |
| `.test.ts` / `.test.tsx` | `__tests__/**` (mirrors source path) | `api.core.test.ts` |

Casing:

- **Component folders**: `camelCase` (first letter lowercase, e.g. `components/ui/button/`), file inside is `camelCase` + `.component.tsx` (e.g. `button.component.tsx`).
- **Everything else** (config, constants, utils, types): `camelCase` file name. The state layer follows [[state-layer]]'s own casing rules if they differ.
- **React component/function names**: `PascalCase` (`Button`, `Title`). Hooks are the exception — `camelCase` starting with `use`.
- **Entity naming**: singular for `types/<entity>/`, `config/api/`, and the state layer's per-entity files — the route/plural is only used for URL and list-page wording.
- Interfaces that describe a structural *contract* something must conform to (API config shape, request options) are prefixed `I` (`IApiConfig`, `IApiOptions`). Plain domain data types and component props are **not** prefixed (`Character`, `ButtonProps`) — the `I` prefix signals "shape of a system, not a record." [[state-layer]] applies this same rule to its own state-shape interfaces.

Export pattern:

- Components in `components/**` (`.component.tsx`) are `const` arrow functions with an explicit `ReactElement` return type, exported as named exports at the bottom of the file (not inline on the declaration):

  ```tsx
  const Button = ({ variant = "primary", ...props }: ButtonProps): ReactElement => {
    return <button {...props} />;
  };

  export { Button };
  ```
- Config/constant/util/error files export named bindings only — no default exports, except where Next.js itself requires one (`page.tsx`, `layout.tsx`).
