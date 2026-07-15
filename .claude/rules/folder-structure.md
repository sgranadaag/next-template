# Folder structure

Type-based (not feature-based) organization under `src/`. Every file belongs
to exactly one of these top-level folders based on *what it is*, not *what
feature it's for*:

```
src/
  app/                     App Router routes only, flat (no route groups)
    providers.tsx           PROVIDERS_REGISTER array + reduceRight composition,
                             registers every context provider, once
    <entity>/
      page.tsx             list page
      [param]/page.tsx     detail page (dynamic route), when the entity has one
  components/
    ui/                    atomic, reusable, presentational components (Button, Card, Title...)
  context/                 one *.context.tsx per entity — the provider + use<Entity>Context hook only
  reducers/                one *.reducer.ts per entity — the useReducer reducer + initialState only
  config/api/              one *.config.ts per entity — IApiConfig endpoint definitions
  constants/                other static config/lookup values (e.g. api.constants.ts)
  core/                    api.core.ts — the single request() HTTP function, nothing else here
  errors/                  shared error classes (ApiError)
  schemas/<entity>/        reserved for declarative form/table schemas (currently unused —
                           only add files here if you're rendering a form or table for a new entity)
  styles/                  SCSS: variables, reset, mixins, components/, pages/
  types/                   TypeScript types, mirrors this tree 1:1 (types/components/**,
                           types/core/, types/<entity>/, types/context/<entity>.types.ts for
                           the action union + I<Entity>Context) — aliased as @shared
  utils/                   pure, stateless helper functions
  __tests__/               mirrors src/ structure, one test file per source file
```

Rules:

- Route-only UI (used by exactly one route) lives inline in that route's `page.tsx`. Anything used by 2+ routes goes in `components/`.
- `app/**/page.tsx` reads state and calls actions via `use<Entity>Context()` — it never calls `request`/`fetch` directly and never shapes response data inline (that's the reducer's job).
- A new entity gets one file in each of: `types/<entity>/`, `types/context/`, `config/api/`, `reducers/`, `context/` (+ registering its provider in `app/providers.tsx`'s `PROVIDERS_REGISTER`), and `app/<entity>/`. See [[responsibility-layers]].
- Don't create feature folders that cut across these (e.g. no `features/example/` bundling context+reducer+config together) — that breaks the established convention and makes the template inconsistent with sibling microfrontends.
- `types/` mirrors the folder it describes, not a flat dump: a config's shape goes in `types/core/`, a domain entity's data/state shape in `types/<entity>/`, that entity's action union + context interface in `types/context/`, component props in `types/components/**`.
- Cross-folder imports always go through a path alias (`@context/*`, `@reducers/*`, `@shared/*`, ...) — never a relative `../` import between top-level `src/` folders. Keep `tsconfig.json` and `jest.config.ts`'s `moduleNameMapper` in sync whenever a new top-level folder is added.
