# Folder structure

Type-based (not feature-based) organization under `src/`. Every file belongs
to exactly one top-level folder based on *what it is*, not *what feature
it's for*. Only the state layer's own folders change with the state manager
— see [[state-layer]].

```
src/
  actions/<entity>.action.ts     the state layer's write side — see [[state-layer]]
  adapters/<entity>.adapter.ts   component data -> what the service expects
  app/                           App Router routes only, flat (no route groups)
    layout.tsx                    root layout: global styles, providers, common layout
    providers.tsx                 whatever the state layer needs at the app root
    page.tsx
    <route>/
      page.tsx                    the page: params, metadata, composition
      _components/                that route's own sections, private to it
        <section>.component.tsx
      [param]/                    a subpage owns its sections the same way
        page.tsx
        _components/
          <section>.component.tsx
  common/                        everything shared by 2+ routes, split by kind
    ui/<name>.component.tsx       atomic, presentational components
    layout/<name>.component.tsx   the app frame: layout, header, footer
    hocs/<name>.hoc.tsx
    hooks/<name>.hook.ts
  config/api/<service>.config.ts  baseUrl + endpoints of one backend service
  constants/<entity>.constant.ts  fixed values that never change at runtime
  core/api.core.ts               the single request() function — the only fetch
  errors/<name>.error.ts         shared error classes
  schemas/<name>.schema.ts       the data a component renders: text and structure
  selectors/<entity>.selector.ts service data -> what the component renders
  slices/<entity>.slice.ts       the state layer's store — see [[state-layer]]
  store.ts
  styles/                        SCSS, mirroring common/ and app/ — see [[styling]]
  types/                         TypeScript types, mirroring what they describe
  utils/<name>.util.ts           pure, stateless helpers
  __tests__/                     mirrors what it tests — see [[testing]]
```

## One file, no folder

A folder is created only once it holds more than one file. A single util is
`utils/dom.util.ts`, never `utils/dom/dom.util.ts`; a single schema is
`schemas/navigation.schema.ts`. When a second file of the same kind arrives
and the two belong together, they move into a folder named for what groups
them (`utils/common/richText.util.ts`).

**`types/` is the exception**: it always mirrors the shape of what it
describes, so a type is found where its source lives —
`types/common/ui/button.types.ts` for `common/ui/button.component.tsx`,
`types/<entity>/<entity>.types.ts` for one entity's domain types. A layer
that is a single file at the root of `src/` keeps its types at the root of
`types/` (`types/apiCore.types.ts`, `types/navigation.types.ts`).

## Pages and their sections

- A route folder under `app/` holds its `page.tsx` and a private
  `_components/` folder. `page.tsx` reads the route params, exports the
  metadata and composes the page; each section it is made of is one file in
  `_components/`, named for what the section *is* (`intro.component.tsx`),
  never for the page it sits on.
- **A subpage owns its own `_components/`.** `app/<route>/[param]/` is a page
  like any other: it gets its own folder of sections rather than borrowing
  its parent's.
- A section used by 2+ routes is not a section: it moves to `common/`.

## `schemas/` vs `constants/`

- **`constants/`** — a fixed value the code reads as a value: a slice name,
  an action-type string, an enum, a default message.
- **`schemas/`** — the data a component *renders*: the text and the structure
  of it. A schema holds no JSX, names no component and has no logic; it is
  the content, and the component decides how it looks.

## Adapters and selectors

These are the two transformation points of the app, one per direction, and
both are called by the component that renders — see
[[responsibility-layers]] for the full contract:

- `selectors/` formats what comes **from** the service into what the
  component renders.
- `adapters/` transforms what the component holds into what the persistence
  layer expects **toward** the service.

## Path aliases

Cross-folder imports always go through an alias declared in
`tsconfig.json`'s `paths` and mirrored in `jest.config.ts`'s
`moduleNameMapper` — never a relative `../` import. A `./` import of a
sibling in the same folder (a page importing its own `_components/`) is
fine.

`@app/*`, `@common/*`, `@schemas/*`, `@adapters/*`, `@selectors/*`,
`@actions/*`, `@slices/*`, `@store`, `@config/*`, `@constants/*`, `@core/*`,
`@errors/*`, `@utils/*`, `@shared/*` → `src/types/*`, and `@mocks/*` →
`src/__tests__/mocks/*`.

Keep the two files' alias sets in sync whenever a folder is added, renamed
or removed: `npm run check:standards` fails when they drift apart or when an
alias points at a folder that no longer exists.
