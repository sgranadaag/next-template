# next-core

A reusable template for Next.js microfrontends. It holds the architecture
every microfrontend built from it shares — the layers, the tooling, the
shared components, the rules — plus one worked example that exercises all
of it end to end. No business logic lives here: a real project is created
from this repository, keeps it as its `core` git remote, and adds its own
entities on top.

## Branches

The same architecture is kept on parallel branches, one per state manager.
Only the state layer differs between them.

| Branch | State manager |
| --- | --- |
| `main` | None wired up — the fork point for a new implementation |
| `stable/redux` | Redux Toolkit |
| `stable/context` | React Context + `useReducer` |

**This is `stable/context`.**

## Stack

> This template runs on **Node 24** (Next.js needs at least 20.9). The exact
> version is pinned in `.nvmrc` — run `nvm use` to switch to it.

- **Next.js (App Router)** + React + TypeScript (strict)
- **State**: pluggable; React Context + `useReducer` on this branch — one
  provider, reducer and set of selectors per backend service, with no state
  dependency in `package.json`
- **HTTP**: `src/core/api.core.ts` exports the single `request()` wrapper.
  It is the only place `fetch` is called; each backend service declares its
  `baseUrl` and endpoints in `config/api/<service>.config.ts`
- **Two transformation points**: `selectors/` format what comes *from* a
  service into what a component renders; `adapters/` transform what a
  component holds into what the service expects
- **Schemas as data**: the content a component renders — its text and its
  structure — lives in `schemas/`, never inside the component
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
cp .env.example .env         # point NEXT_PUBLIC_API_URL at your backend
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

The architecture is layered around the pages: `app/` is the entry point, and
everything else exists to serve it. Files are organized by *what a file is*,
not by the feature it belongs to.

The logic is divided into five groups, each with its own responsibility:

1. **Presentation** — the React components that render information for the
   user (`app/`, `common/`, `styles/`).
2. **State and persistence** — everything HTTP, plus the application state
   (`context/`, `reducers/`, `core/`, `config/`, `constants/`).
3. **Transformers** — the boundary of the presentation layer: it decides the
   shape of the data that comes in and goes out (`selectors/`, `adapters/`).
4. **Business rules and content** — the rules and the data each
   implementation needs (`schemas/`, `utils/`).
5. **Testing** — proof that the components render and the helpers compute
   (`__tests__/`).

Which is exactly how `src/` is laid out:

```
src/
  app/            1 · presentation — routes only: page.tsx plus its own _components/
  common/             shared across routes: ui/, layout/, hooks/, hocs/
  styles/             SCSS: _variables, _mixins, _reset, common/, pages/

  context/        2 · state and persistence — one provider per service: state plus its operations
  reducers/           the pure function that changes the state
  core/               api.core.ts — the only place fetch is called
  config/api/         one config per backend service
  constants/          fixed values: action types, enums

  selectors/      3 · transformers — service data -> what the component renders
  adapters/           component data -> what the service expects

  schemas/        4 · business rules and content — what a component renders
  utils/              pure, stateless helpers

  __tests__/      5 · testing — components and utils, with every fixture in mocks/

  types/          mirrors the tree it describes
  errors/         shared error classes (ApiError)
```

### 1. Presentation — `app/`, `common/`, `styles/`

For the presentation layer I follow the standard Next.js defines for routing
— see the [Next.js App Router docs](https://nextjs.org/docs/app) — and
structure it in a specific way, so that the code stays maintainable and
scalable and each part keeps its responsibility apart from the rest.

Following that idea, every page has a **`_components/` folder** beside it.
It holds the components that compose that page and are used only by it, and
**every subpage follows the same structure**. That way, finding the
components that belong to one part of the app — and changing them without
complications — is mechanical.

Pages and their components are specific, and coupled to one implementation.
So there is a second layer for the opposite: **`common/`**, which holds every
component, hook, HOC and layout shared by the whole app. Those are meant to
be generic enough for any page to use, which is what keeps the whole
application on one set of styles and behaviors.

The pattern runs from most specific to most generic:

```
page  →  _components/  →  common/
```

Each level is composed of the level to its right.

**How do you decide which kind of component to create?**

- If it could be used elsewhere in the app without coupling it to a specific
  implementation — it belongs in `common/`.
- If it is part of one page and exists to compose that page, it belongs in
  that route's `_components/`.
- If it is genuinely different, with its own behavior and its own URL, it
  needs a new page.

> All of these components are styled in the `styles/` layer, which mirrors
> the same folder structure, so finding a component's stylesheet is
> mechanical.

### 2. State and persistence — `context/`, `reducers/`, `core/`, `config/`

This layer is the main difference between the branches: depending on your
needs and your experience, you may prefer Context over Redux, or your own
state and persistence layer.

The idea is simple: the user triggers an action that asks a service for
data, the data is stored, and the component reacts to that change and
renders whatever came back. That is the
[Flux pattern](https://www.reactjs.wiki/que-es-flux) — the same one
[Redux](https://redux-toolkit.js.org/usage/usage-guide) was built on, except
React already implements it natively with
[`useReducer`](https://react.dev/reference/react/useReducer), which is what
this branch uses, with no external state dependency.

Following that, I split the pieces involved into:

- **`context/`** — where the data is stored and exposed: one provider per
  service, holding the state and the operations run against it.
- **`reducers/`** — the pure function that turns each start, success or
  error into the new state.
- **`core/`** — the request manager, the only place `fetch` is implemented.
  You can replace it whenever you need to.
- **`config/` and `constants/`** — the values a request is built from, plus
  the action types the reducer answers to.

The repeated part is shared: `common/hooks/useAsyncDispatch.hook.ts` takes
the start and error action types and wraps any request in that cycle, so no
provider writes it twice. Every provider is registered in
`app/providers.tsx`, which composes them into a single tree.

> This layer also owns the **selectors**, which read the data out of the
> state and transform it. I deliberately describe them in the next group,
> since transforming is a job of its own.

For the implementation, the best approach in my opinion is one set of these
files **per service**: it splits the responsibility and makes it obvious
which service each flow talks to.

### 3. Transformers — `selectors/`, `adapters/`

This layer comes from needing somewhere to transform the data that goes into
a component and the data that comes out of it. Think of it as the
**boundary** that manages how data enters and leaves the presentation layer.

- **Selectors** take what the state holds, turn it into something the
  component understands, and the component renders or operates on it.
- **Adapters** do the opposite: a component sends data back to a backend
  that may expect a different shape, and the adapter is what produces it.

Selectors are usually written inside the state implementation, but in this
structure I keep them decoupled from it, because what they do is transform,
not store. That is also what makes swapping the state manager cheap: only
the folder that stores changes.

### 4. Business rules and content — `schemas/`, `utils/`

This project is not only a starting point for development: it is also meant
to show *why* you should split your data this way. The presentation layer is
built to hold components that are as dynamic as possible, whose
responsibility is rendering data in a specific way — and nothing else.

That leaves the business rules and the content, which is what these two
folders are for:

- **`schemas/`** hold the static data a component renders, and the structure
  of it, so the same component can serve many cases.
- **`utils/`** hold the shared operations any part of the app may need.

The components then only render what they are handed, which keeps
presentation and content apart. The nice part is what that does to growth:
adding a case often means just adding a schema and registering it.

### 5. Testing — `__tests__/`

Testing is simpler at this point. There are two things to prove: that the
components we built render — inputs, titles, sections — and that the utils
compute what we expect. Everything else is persistence and wiring, covered
through the components that use it.

`common/` and `utils/` mirror the source tree file for file; `app/` groups by
page, one file per page and subpage. Every fixture lives in
`__tests__/mocks/`, never inline in a test.

## The worked example

To show how the project is meant to be used, `/example` reads a public API —
the [Rick and Morty API](https://rickandmortyapi.com) — and renders it
through the whole structure:

| Route | What it shows |
| --- | --- |
| `/` | The entry point: `common/ui` components only, no state and no data |
| `/example` | A page composed of its own `_components/` — `EXAMPLE_SCHEMA` rendered through a section wrapped in the `withBaseClass` HOC, plus the list the state layer fetched, read through a selector |
| `/example/[character]` | A subpage with its own `_components/`: it calls one of its context's operations on mount and hands the record to a presentational component |

Read it alongside the rules: every rule has at least one concrete instance
there. CLAUDE.md lists its files for when a new project removes it.

## Creating a microfrontend from the template

1. Pick the branch whose state manager you want, create the new repository
   from it, and add this repository as its `core` remote.
2. Rename the project in `package.json`, and update `.env.example` / `.env`
   with the new service's URLs.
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
