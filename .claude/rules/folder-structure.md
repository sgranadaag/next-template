# Folder structure

Type-based (not feature-based) organization under `src/`. Every file belongs
to exactly one of these top-level folders based on *what it is*, not *what
feature it's for*. This layout is identical on every `stable/*` branch,
regardless of which state manager that branch uses — the state layer's own
folder(s)/file(s) are the one exception, and those are documented in
[[state-layer]], not here.

```
src/
  app/                     App Router routes only, flat (no route groups)
    providers.tsx           registers whatever the state layer needs at the app root
    <entity>/
      page.tsx             list page
      [param]/page.tsx     detail page (dynamic route), when the entity has one
  components/
    ui/                    atomic, reusable, presentational components (Button, Card, Title...)
  config/api/              one *.config.ts per entity — IApiConfig endpoint definitions
  constants/                other static config/lookup values (e.g. api.constants.ts)
  core/                    api.core.ts — the single request() HTTP function, nothing else here
  errors/                  shared error classes (ApiError)
  schemas/<entity>/        reserved for declarative form/table schemas (currently unused —
                           only add files here if you're rendering a form or table for a new entity)
  styles/                  SCSS: variables, reset, mixins, components/, pages/
  types/                   TypeScript types, mirrors this tree 1:1 (types/components/**,
                           types/core/, types/<entity>/) — aliased as @shared
  utils/                   pure, stateless helper functions
  __tests__/               mirrors src/ structure, one test file per source file
  <state layer>            implementation-specific folder(s) — see [[state-layer]] for this
                           branch's concrete names, files, and registration point
```

Rules:

- Route-only UI (used by exactly one route) lives inline in that route's `page.tsx`. Anything used by 2+ routes goes in `components/`.
- `app/**/page.tsx` reads and mutates domain state only through the state layer's public interface — it never calls `request`/`fetch` directly and never shapes response data inline (that's the state layer's job). See [[responsibility-layers]].
- A new entity gets: a `types/<entity>/` file, a `config/api/<entity>.config.ts` file, whatever state-layer file(s) [[state-layer]] prescribes, and an `app/<entity>/` route. Implement every layer before wiring the page — see [[responsibility-layers]].
- Don't create feature folders that cut across these (e.g. no `features/example/` bundling config+state+types together) — that breaks the established convention and makes the template inconsistent across sibling microfrontends and branches.
- `types/` mirrors the folder it describes, not a flat dump: a config's shape goes in `types/core/`, a domain entity's data shape in `types/<entity>/`, component props in `types/components/**`. The state layer's own internal types (action unions, store-shape interfaces, etc.) live wherever [[state-layer]] says.
- Cross-folder imports always go through a path alias declared in `tsconfig.json`'s `paths` (and mirrored in `jest.config.ts`'s `moduleNameMapper`) — never a relative `../` import between top-level `src/` folders. Keep the two files' alias sets in sync whenever a folder is added, renamed, or removed.
