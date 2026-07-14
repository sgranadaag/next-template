# Naming conventions

File suffixes signal the layer a file belongs to — never mix layers in one
file, and never drop the suffix.

| Suffix | Folder | Example |
| --- | --- | --- |
| `.component.tsx` | `components/**` | `button.component.tsx` |
| `.hook.ts` | `hooks/` | `useExamples.hook.ts` |
| `.service.ts` | `services/` | `example.service.ts` |
| `.context.tsx` | `context/` | `example.context.tsx` |
| `.types.ts` | `types/` | `example.types.ts` |
| `.util.ts` | `utils/` | `date.util.ts` |
| `.constants.ts` | `constants/` | `api.constants.ts` |
| `.error.ts` | `errors/` | `api.error.ts` |
| `.schema.ts` / `.schema.tsx` | `schemas/<entity>/` | `form.schema.ts`, `table.schema.tsx` (use `.tsx` only if it contains JSX, e.g. cell renderers) |
| `.test.ts` / `.test.tsx` | `__tests__/**` (mirrors source path) | `useForm.hook.test.ts` |

Casing:

- **Component folders**: `camelCase` (first letter lowercase, e.g. `components/ui/button/`, `components/ui/formBuilder/`), file inside is `camelCase` + `.component.tsx` (e.g. `button.component.tsx`).
- **Everything else** (hooks, services, contexts, utils, types, constants): `camelCase` file name.
- **React component/function names**: `PascalCase` (`ExamplesTable`, `useExamples` is the exception — hooks are `camelCase` starting with `use`).
- **Entity naming**: singular for types/services/schemas folders (`example.types.ts`, `schemas/example/`), the route/plural is only used for the URL and list-page wording (`/examples`).

Export pattern:

- Services export a singleton instance, not the class: `export const exampleService = new ExampleService();`.
- Contexts export the provider component and a `use<Domain>Context` hook that throws if used outside the provider — never export the raw Context object.
- Hooks that wrap a context are named `use<Domain>s` for list-oriented entities (`useExamples`) or `use<Domain>` for singular ones — match whichever reads naturally for that entity.
- Components in `components/**` (`.component.tsx`) are `const` arrow functions with an explicit `ReactElement` return type, exported as named exports:

  ```tsx
  export const Button = ({ variant = "primary", ...props }: ButtonProps): ReactElement => {
    return <button {...props} />;
  };
  ```