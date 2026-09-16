# next-core

A reusable template for Next.js microfrontends. It holds the architecture
every microfrontend built from it shares — the layers, the tooling, the
shared components, the rules — plus one worked example that exercises all
of it end to end. No business logic lives here: a real project is created
from this repository, keeps it as its `core` git remote, and adds its own
entities on top.

The rules in `.claude/rules/` were rewritten after the first real project
built on the template. That project uncovered responsibilities the original
skeleton never planned for — adapters, schemas as data, families of pages,
render types — and each lesson was brought back here in the abstract, so
the next project starts from it instead of rediscovering it.

## Branches

The same architecture is kept on parallel branches, one per state manager.
Only the state layer differs between them.

| Branch | State manager |
| --- | --- |
| `main` | None wired up — the fork point for a new implementation |
| `stable/redux` | Redux Toolkit |
| `stable/context` | React Context + `useReducer` |

## Stack

> This template runs on **Node 24** (Next.js needs at least 20.9). The exact
> version is pinned in `.nvmrc` — run `nvm use` to switch to it.

- **Next.js (App Router)** + React + TypeScript (strict)
- **State**: pluggable; Redux Toolkit on `stable/redux` — one set of
  actions, slice and selectors per backend service
- **HTTP**: `src/core/api.core.ts` exports the single `request()` wrapper.
  It is the only place `fetch` is called; each backend service declares its
  `baseUrl` and endpoints in `config/api/<service>.config.ts`
- **Adapters**: `adapters/<entity>/<member>/` is the boundary with the
  backend in both directions — pure, no React
- **Schemas as data**: a schema carries marked text and a *render type*,
  never JSX and never a component; a Builder maps the render type to a
  component
- **Styling**: SCSS only, one partial per component or section, tokens in
  CSS custom properties
- **Testing**: Jest + React Testing Library, mirroring `src/`; tests are
  type-checked, linted, and run on pre-push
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
  app/          App Router routes only, flat — page.tsx + _components/
  common/       shared components: ui/, layout/, hooks/, hocs/
  adapters/     one folder per member, one file per direction
  config/api/   one config per backend service
  constants/    fixed values: slice names, action types, enums
  core/         api.core.ts — the only place fetch is called
  errors/       shared error classes (ApiError)
  schemas/      what a generic renderer reads — shapes, content, registries
  actions/ slices/ selectors/ store.ts    the Redux state layer (this branch)
  styles/       SCSS: _variables, _mixins, _reset, common/, pages/
  types/        mirrors the tree it describes
  utils/        pure, stateless helpers, grouped by kind
  __tests__/    mirrors app/, common/, core/ and utils/
```

The logic splits into four groups.

### 1. Presentation — `app/`, `common/`, `styles/`

Each folder under `app/` is a route. Its `page.tsx` is a Server Component: it
reads the route params, owns the page's metadata, and composes the page out
of **sections** kept in that route's private `_components/` folder. Only a
section that needs hooks or state becomes a Client Component — never the
whole page.

`common/` sits outside every route and holds what all of them share:
presentational primitives in `common/ui/`, route-spanning pieces in
`common/layout/`, reusable hooks and higher-order components. The pattern
runs from specific to generic — `page → _components/ → common/` — and each
level is composed of the one to its right. If a component could be used
anywhere without being coupled to one implementation, it belongs in
`common/`; if it exists to compose one page, it belongs in that route's
`_components/`.

Every component has its stylesheet in `styles/`, which mirrors the same
split, so finding one is mechanical.

### 2. State and persistence — the state layer, `core/`, `config/`

This layer fetches data from the backend services and hands it to the
application, using React's reactivity to update whatever reads it. A
component triggers an **action** to change something and reads through the
state layer's read interface to display it; the action calls `request()`
with the backend's config, and the state is updated with the response.

On `stable/redux` that means `actions/` (async thunks), `slices/` (the
state and how each thunk changes it) and `selectors/` (reading it back),
grouped **by backend service** rather than by entity, so everything one
service owns stays in one place.

The state layer stores payloads exactly as the backend sent them. Turning
them into something drawable is the next group's job.

### 3. Declarations — `adapters/`, `schemas/`, `utils/`

A component designed for one case gets rebuilt for the second and the
third. The answer here is **components that change with the data they
receive**: the variants share a shape, and what varies is the declaration
handed to them.

- **Adapters** transform data at the boundary. An inbound adapter turns
  what a service sent into the view the renderer reads; an outbound adapter
  turns what the user did into the body the receiving service expects.
- **Schemas** declare, as data, what to draw: text with marks for emphasis
  and links, accessors that read the view, and a *render type* for each
  part. A **Builder** holds the one exhaustive map from render type to
  component, so a schema never imports a component.
- **Utils** are the pure functions that cut across every implementation —
  parsers, resolvers, formatters.

When several routes differ only in their data they become a **family**: one
renderer, and one definition per member collected in a registry. Adding a
member means one adapter folder, one schema folder and one registry line —
no new component, and nothing to change in how data is fetched or displayed.

### 4. Testing — `__tests__/`

Utilities, components, pages and the request core get tests of their own.
The state layer, adapters and schemas are covered through the page and
section tests that exercise them — and every member of a family gets its
own test, rendering its real definition from a realistic payload.

## The worked example

`/example` reads the public [Rick and Morty API](https://rickandmortyapi.com)
and is built as a family of three members — characters, locations and
episodes:

- `/example` lists the members straight from the registry.
- `/example/[resource]` is one list renderer for all three.
- `/example/[resource]/[id]` is one detail renderer whose fields are
  declared per member and drawn through a render-type Builder.

Read it alongside the rules: every rule has at least one concrete instance
there. CLAUDE.md lists its files for when a new project removes it.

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
