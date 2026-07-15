# Folder structure

Type-based (not feature-based) organization under `src/`. Every file belongs
to exactly one of these top-level folders based on *what it is*, not *what
feature it's for*:

```
src/
  app/                     App Router routes only, flat (no route groups)
    <entity>/
      page.tsx             list page
      [param]/page.tsx     detail page (dynamic route), when the entity has one
  components/
    ui/                    atomic, reusable, presentational components (Button, Card, Title...)
  actions/                 one *.action.ts per entity — createAsyncThunk definitions only
  selectors/               one *.selector.ts per entity — plain + createSelector-memoized reads
  slices/                  one *.slice.ts per entity (createSlice), plus index.ts barrel
                           re-exporting every reducer as a named export for the store
  store.ts                 configureStore, RootState/AppDispatch types, useAppDispatch hook
  config/api/              one *.config.ts per entity — IApiConfig endpoint definitions
  constants/slices/        one *.constant.ts per entity — SLICE_NAME + action type strings
  constants/               other static config/lookup values (e.g. api.constants.ts)
  core/                    api.core.ts — the single request() HTTP function, nothing else here
  errors/                  shared error classes (ApiError)
  schemas/<entity>/        reserved for declarative form/table schemas (currently unused —
                           only add files here if you're rendering a form or table for a new entity)
  styles/                  SCSS: variables, reset, mixins, components/, pages/
  types/                   TypeScript types, mirrors this tree 1:1 (types/components/**,
                           types/core/, types/services/<entity>/, types/slices/) — aliased as @shared
  utils/                   pure, stateless helper functions
  __tests__/               mirrors src/ structure, one test file per source file
```

Rules:

- Route-only UI (used by exactly one route) lives inline in that route's `page.tsx`. Anything used by 2+ routes goes in `components/`.
- `app/**/page.tsx` dispatches actions (via `useAppDispatch`) and reads state (via `useSelector` + a selector) — it never calls `request`/`fetch` directly and never shapes response data inline (that's a selector's job).
- A new entity gets one file in each of: `types/services/<entity>/`, `types/slices/`, `config/api/`, `constants/slices/`, `actions/`, `selectors/`, `slices/` (+ a registration line in `slices/index.ts`), and `app/<entity>/`. See [[responsibility-layers]].
- Don't create feature folders that cut across these (e.g. no `features/example/` bundling actions+selectors+slices together) — that breaks the established convention and makes the template inconsistent with sibling microfrontends.
- `types/` mirrors the folder it describes, not a flat dump: a config's shape goes in `types/core/`, a slice's state shape in `types/slices/`, a domain entity in `types/services/<entity>/`, component props in `types/components/**`.
