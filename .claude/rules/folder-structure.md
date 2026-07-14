# Folder structure

Type-based (not feature-based) organization under `src/`. Every file belongs
to exactly one of these top-level folders based on *what it is*, not *what
feature it's for*:

```
src/
  app/                     App Router routes only, flat (no route groups)
    <entity>/
      page.tsx             list page
      new/page.tsx         create page
      _components/         route-only components (not reused elsewhere)
  components/
    layout/                app shell: Header, Sidebar, AppLayout
    ui/                    atomic, reusable components (Button, Card, Input, DataTable, FormBuilder...)
  context/                 one React Context + useReducer per domain, plus app.provider.tsx
  core/                    ApiCore — the base HTTP client, nothing else goes here
  errors/                  shared error classes (ApiError)
  hooks/                   custom hooks — one per domain, wraps its context
  schemas/<entity>/        form.schema.ts + table.schema.tsx per entity
  services/                one *.service.ts per entity, each extends ApiCore
  styles/                  SCSS: variables, reset, mixins, components/, pages/
  types/                   TypeScript types, one *.types.ts per domain (aliased as @shared)
  utils/                   pure, stateless helper functions
  constants/               static config/lookup values
  __tests__/               mirrors src/ structure, one test file per source file
```

Rules:

- Route-only UI (used by exactly one route) lives in that route's `_components/` folder. Anything used by 2+ routes goes in `components/`.
- Never put fetch calls, business rules, or state directly in `app/**/page.tsx` — a page composes hooks + components, nothing more.
- A new entity always gets a folder/file in `schemas/<entity>/`, a file in `services/`, a file in `context/`, and a file in `hooks/` — see [[responsibility-layers]].
- Don't create feature folders that cut across these (e.g. no `features/examples/` bundling components+hooks+services together) — that breaks the established convention and makes the template inconsistent with sibling microfrontends.