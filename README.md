# next-core

A reusable template for Next.js microfrontends. It holds the architecture
every microfrontend built from it shares — the layers, the tooling, the
shared components, the rules — plus one worked example that exercises all
of it end to end. No business logic lives here: a real project is created
from this repository, keeps it as its `core` git remote, and adds its own
entities on top.

The rules in `.claude/rules/` were rewritten after the first real project
built on the template. That project uncovered responsibilities the original
skeleton never planned for — every page owning its own sections, the two
points where data is transformed, content living as data instead of inside
components — and each lesson was brought back here in the abstract, so the
next project starts from it instead of rediscovering it.

## Branches

The same architecture is kept on parallel branches, one per state manager.
Only the state layer differs between them.

| Branch | State manager |
| --- | --- |
| `main` | None wired up — the fork point for a new implementation |
| `stable/redux` | Redux Toolkit |
| `stable/context` | React Context + `useReducer` |

**This is `stable/context`**: React Context plus `useReducer` replaces the
whole state layer — one provider per entity, no store and no state
dependency in `package.json`. See `.claude/rules/state-layer.md`.

## Stack

> This template runs on **Node 24** (Next.js needs at least 20.9). The exact
> version is pinned in `.nvmrc` — run `nvm use` to switch to it.

- **Next.js (App Router)** + React + TypeScript (strict)
- **State**: React Context + `useReducer` on this branch — a component reads
  through a selector and writes through the named actions its context
  exposes
- **HTTP**: `src/core/api.core.ts` exports the single `request()` wrapper.
  It is the only place `fetch` is called; each backend service declares its
  `baseUrl` and endpoints in `config/api/<service>.config.ts`
- **Two transformation points**: `selectors/` format what comes *from* a
  service into what a component renders; `adapters/` transform what a
  component holds into what the service expects
- **Schemas as data**: the content a component renders — text and structure
  — lives in `schemas/`, never inside the component
- **Styling**: SCSS only, one partial per component or section, tokens in
  CSS custom properties
- **Testing**: Jest + React Testing Library — components and utils, with
  every fixture in `__tests__/mocks/`
- **Containerization**: multi-stage `Dockerfile` (dev / builder /
  production, standalone output)

## Getting started

```bash
nvm use                      # Node 24, pinned in .nvmrc
npm i
cp .env.example .env.local   # point NEXT_PUBLIC_API_URL at your backend
npm run dev                  # http://localhost:3000
```

| Command | Purpose |
| --- | --- |
| `npm run dev` | Dev server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build (run after `build`) |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | Jest suite (`test:watch` and `test:coverage` also available) |
| `npm run check:standards` | Alias and dependency checks ESLint can't express |

A change is verified with all of them — typecheck, lint, standards, tests and
build — plus a look in `npm run dev` for anything visual.

> `npm run build` and `npm run dev` share the `.next/` directory and overwrite
> each other's manifests. A dev server that suddenly returns 404 for routes
> that exist is this, not a routing bug: stop the dev server before
> building, or delete `.next/` afterwards.

Husky enforces the mechanical subset automatically: **pre-commit** runs
lint-staged → typecheck → `check:standards`, and **pre-push** runs the full
test suite.

## Folder structure and architecture

The architecture is layered around the pages: `app/` is the entry point,
and everything else exists to serve it. Files are organized by *what a file
is*, not by the feature it belongs to:

```
src/
  app/          App Router routes only — page.tsx + its own _components/
  common/       shared across routes: ui/, layout/, hooks/, hocs/
  adapters/     component data -> what the service expects
  config/api/   one config per backend service
  constants/    fixed values that never change at runtime
  core/         api.core.ts — the only place fetch is called
  errors/       shared error classes (ApiError)
  schemas/      the content a component renders: text and structure
  context/ reducers/ selectors/    the state layer on this branch
  styles/       SCSS: _variables, _mixins, _reset, common/, pages/
  types/        mirrors the tree it describes
  utils/        pure, stateless helpers
  __tests__/    components and utils, plus every fixture in mocks/
```

The three state folders are the only ones that change with the state
manager: `stable/redux` has `actions/`, `slices/` and `store.ts` instead,
and `main` has none.

The logic splits into four groups.

### 1. Presentation — `app/`, `common/`, `styles/`

Each folder under `app/` is a route. Its `page.tsx` reads the route params,
owns the page's metadata, and composes the page out of **sections** kept in
that route's private `_components/` folder. A subpage under it owns its
sections the same way, in its own `_components/`. Only a section that needs
hooks or state becomes a Client Component — never the whole page.

`common/` sits outside every route and holds what all of them share:
presentational primitives in `common/ui/`, the app frame in `common/layout/`
(layout, header, footer), plus reusable hooks and higher-order components.
The pattern runs from specific to generic — `page → _components/ → common/`
— and each level is composed of the one to its right. If a component could
be used anywhere without being coupled to one implementation, it belongs in
`common/`; if it exists to compose one page, it belongs in that route's
`_components/`.

Every component has its stylesheet in `styles/`, which mirrors the same
split, so finding one is mechanical.

### 2. State and persistence — `context/`, `reducers/`, `core/`, `config/`

This layer fetches data from the backend services and hands it to the
application, using React's reactivity to update whatever reads it. A
component calls one of the **actions** its context exposes, that action
calls `request()` with the service's config, and the reducer turns the
pending, success or error into the state the provider owns.

On this branch the whole layer is React's own: `context/` holds one provider
per entity plus the shared `useAsyncDispatch` hook, and `reducers/` holds
the pure reducer that changes the state. There is no store, and
`app/providers.tsx` composes every provider through one array.

The state keeps payloads exactly as the service sent them. Shaping them is
the next group's job — which is why swapping the state manager changes
nothing else.

### 3. Transformations — `selectors/`, `adapters/`, `schemas/`, `utils/`

Data crosses the app twice, and each crossing has one owner. Both are called
by the component that renders, so a component never reshapes anything
itself:

- **Selectors** are the read side: they take what the service left in state
  and format it into what the component renders — picking fields, combining
  them, deriving values.
- **Adapters** are the write side: they take what the component holds — a
  form, a selection — and transform it into the shape the persistence layer
  expects.
- **Schemas** hold the content a component renders, as data: its text and
  its structure, with no JSX and no logic. That is what lets one component
  serve many cases: what varies is the schema handed to it.
- **Utils** are the pure functions that cut across all of it — parsers,
  formatters, business rules extracted out of components.

### 4. Testing — `__tests__/`

Two things get tested: **components** (every `.tsx` that renders) and
**business logic** (every exported function in `utils/`). Everything else —
the state layer, configs, the request core — is persistence and wiring,
covered through the components that use it.

`common/` and `utils/` mirror the source tree file for file; `app/` groups
by page, one file per page and subpage. Every fixture lives in
`__tests__/mocks/`, never inline in a test.

## The worked example

`/example` is built against the public
[Rick and Morty API](https://rickandmortyapi.com) and exists to show the
structure, not a feature:

- `/example` composes its `_components/`, renders a schema through a section
  wrapped by a HOC, and lists what the example's context fetched.
- `/example/[character]` is a subpage with its own `_components/`: it
  fetches one record on mount and hands it to a presentational section.

Read the example alongside the rules: every rule has at least one concrete
instance there, and CLAUDE.md lists its files for when a new project removes
it.

## Creating a microfrontend from the template

1. Pick the branch whose state manager you want, create the new repository
   from it, and add this repository as its `core` remote.
2. Rename the project in `package.json`, and update `.env.example` /
   `.env.local` with the new service's URLs.
3. Update the project declarations in `CLAUDE.md` (content and
   documentation language).
4. Remove the worked example (CLAUDE.md lists its files) and add your real
   entities following `.claude/rules/responsibility-layers.md`, one file per
   layer.
5. Verify with the full gate before the first commit.

When the new project discovers something the rules didn't plan for, fix it
here first, in the abstract, and pull it from `core`.

## Development guide

**Rules** (`.claude/rules/`) are the conditions every change satisfies:
responsibility layers, folder structure, naming, state layer, styling and
testing. They are what keeps code written by different people — or by
Claude — speaking the same language. Read them whenever you doubt where
something goes.

If you have any doubt about how the template is structured or why a rule
exists, **ask Claude** — it has the rules, the example and the reasoning
behind each decision.
