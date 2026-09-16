# next-core

Reusable Next.js microfrontend **template**: architecture, tooling and one
worked example — no business logic, no real entities. A microfrontend is
created from it (and keeps it as its `core` git remote), then extended with
real entities following
[.claude/rules/responsibility-layers.md](.claude/rules/responsibility-layers.md).

Everything in `.claude/rules/` is kept deliberately **abstract**: the rules
describe the responsibility of each layer, never a particular feature, so
they travel unchanged into every project created from here. A new flow
follows them as written; if a flow doesn't fit, the flow is wrong before the
rule is. When a project built on the template uncovers a responsibility the
rules never planned for, the fix lands here first, in the abstract, and
projects pull it from `core`.

[README.md](./README.md) is the narrative introduction: what the template
is, how the layers fit together and why, written for a person arriving at
the repo. The rules are the normative version of the same thing — where the
two ever disagree, the rules are what a change is held to, and the README is
what needs fixing.

Read them before making structural changes. All of them are
state-manager-agnostic **except** `state-layer.md`, which documents what
fills that layer on this branch:

- [.claude/rules/responsibility-layers.md](.claude/rules/responsibility-layers.md) — **start here**: what each layer owns, the direction of dependency, and the patterns that fall out of it
- [.claude/rules/folder-structure.md](.claude/rules/folder-structure.md)
- [.claude/rules/naming-conventions.md](.claude/rules/naming-conventions.md)
- [.claude/rules/state-layer.md](.claude/rules/state-layer.md)
- [.claude/rules/styling.md](.claude/rules/styling.md)
- [.claude/rules/testing.md](.claude/rules/testing.md)

## State management branches

The template keeps parallel branches that implement the same architecture
with a different state manager: `main` (none wired up — the fork point),
`stable/redux` (Redux Toolkit) and **`stable/context` (this branch — React
Context + `useReducer`)**. Only `.claude/rules/state-layer.md`, the state
layer's own source files and their path aliases differ between them — every
other rule, folder and layer is identical on purpose. A change to anything
else is made on every branch; a new state-manager branch copies every rules
file unchanged except `state-layer.md`.

## Project declarations

| Declaration | Value |
| --- | --- |
| Content language (what a user reads) | English |
| Documentation language (`utils/` JSDoc) | English |

A project created from the template changes these values here; the rules
refer to them and never need editing for it.

## Common commands

| Command | Purpose |
| --- | --- |
| `nvm use` | Switch to the Node version pinned in `.nvmrc` (Next.js needs ≥ 20.9) |
| `npm i` | Install dependencies |
| `npm run dev` | Start the dev server (http://localhost:3000) |
| `npm run build` | Production build |
| `npm run start` | Serve the production build (run after `build`) |
| `npm run lint` | Run ESLint |
| `npm test` | Jest suite |
| `npm run test:watch` | Jest watch mode |
| `npm run test:coverage` | Jest coverage |
| `npm run typecheck` | Type-check without emitting output |
| `npm run check:standards` | Alias sync + dependency-usage checks |

Matching slash commands live under `.claude/commands/`: `/dev`, `/build`,
`/start`, `/lint`, `/typecheck`, `/standards-review`.

**`npm run build` and `npm run dev` share `.next/`** and overwrite each
other's manifests. A dev server that suddenly 404s on routes that exist is
this, not a routing bug — stop the dev server before building, or delete
`.next/` afterwards. The same directory holds the route types `tsc` checks,
so a typecheck error naming a route that no longer exists means `.next/` is
stale.

## Verifying a change

The full gate, run on **every change**, not once at the end of a batch:

```
npm run typecheck && npm run lint && npm run check:standards && npm test && npm run build
```

plus a look in `npm run dev` for anything with a visual or interactive
surface. Report what actually ran: if a step failed, say so with its
output; if one was skipped, say that.

## Pre-commit / pre-push hooks

Husky + lint-staged enforce the mechanically-checkable subset of the rules
automatically — they don't replace `/standards-review`'s judgment-based
checks, they catch the deterministic ones before a commit can happen:

- **`.husky/pre-commit`**: `lint-staged` (ESLint `--fix` on staged
  `*.{ts,tsx}` files) → `npm run typecheck` → `npm run check:standards`.
  Any failure aborts the commit, from any tool.
- **`.husky/pre-push`**: `npm test` — the full suite.
- ESLint (`eslint.config.mjs`) enforces, as hard errors: no unused
  imports/locals, no relative-parent (`../`) imports (use a `@alias`), and
  no `fetch` outside `core/api.core.ts`. `src/__tests__/` is linted and
  type-checked like any other source.
- `scripts/check-standards.mjs` (`npm run check:standards`) checks what
  ESLint can't: `tsconfig.json`'s `paths` and `jest.config.ts`'s
  `moduleNameMapper` declare the same aliases pointing at the same folders,
  every alias target exists, and every `package.json` dependency has a real
  usage in `src/` or the root config files.
- What's **not** automated and still needs `/standards-review` or a human:
  the direction of dependency, data being shaped outside a selector, an
  adapter or a util, a schema holding markup or logic, and whether
  `state-layer.md` still matches the code.

## Architecture at a glance

A microfrontend built from this template talks to **separate backend
services** over HTTP — no database, no server-side business logic — so the
App Router is used for routing, layout and metadata, not for Server
Component data fetching:

- **Router**: App Router (`src/app`), flat, no route groups. A `page.tsx`
  composes its own `_components/` sections, and every subpage under it owns
  its sections the same way. Only a section that needs hooks is a Client
  Component.
- **State**: React Context + `useReducer` on this branch — one provider per
  entity owns its state and exposes named actions, with no store and no
  external dependency. See
  [.claude/rules/state-layer.md](.claude/rules/state-layer.md).
- **Persistence**: `src/core/api.core.ts` (`request()`) is the only place
  that calls `fetch`, fed by `config/api/<service>.config.ts`.
- **The two transformation points**: `selectors/` format what comes **from**
  a service into what a component renders; `adapters/` transform what a
  component holds into what the persistence layer expects. The rendering
  component calls both, and never reshapes data itself.
- **Schemas**: `src/schemas/<name>.schema.ts` hold the content a component
  renders — text and structure, as data. No JSX, no component names, no
  logic.
- **Shared UI**: `common/ui/` (presentational), `common/layout/` (the app
  frame: layout, header, footer), `common/hooks/`, `common/hocs/`.
- Path aliases: `@app/*`, `@common/*`, `@schemas/*`, `@adapters/*`,
  `@shared/*` → `src/types/*`, `@utils/*`, `@constants/*`, `@config/*`,
  `@core/*`, `@errors/*`, `@mocks/*` → `src/__tests__/mocks/*`, plus this
  branch's state aliases `@context/*`, `@reducers/*` and `@selectors/*`.

## The worked example

The `example` entity is the reference a new entity is built against, not a
feature. It exercises the structure end to end:

| Route | What it demonstrates |
| --- | --- |
| `/example` | A page composed of its own `_components/`, rendering a schema through a HOC-wrapped section, and a list fetched through the example's context |
| `/example/[character]` | A subpage with its own `_components/`, fetching one record on mount and handing it to a presentational section |

Its files: `config/api/example.config.ts`, `constants/example.constant.ts`,
`types/example/example.types.ts`, `types/context/example.types.ts`,
`reducers/example.reducer.ts`, `context/example.context.tsx`,
`selectors/example.selector.ts`, `schemas/example.schema.ts`,
`app/example/`, `styles/pages/example/`, and the matching
`__tests__/app/example/` plus `__tests__/mocks/app/`.

Removing the example means removing exactly those files, plus its line in
`PROVIDERS_REGISTER`, the `Example` link in `schemas/navigation.schema.ts`
and the image host in `next.config.ts`.

## Good practices

- Keep the template free of business logic — real entities belong to the
  microfrontend created from it. What *does* belong here is anything every
  such project would otherwise rebuild: a layer, a shared component, a rule.
- TypeScript strict mode is on; avoid `any` — use `unknown` + narrowing or a
  real type at I/O boundaries.
- Every new entity gets its own file per layer; don't add a second entity's
  logic into an existing file.
- `config/api/<service>.config.ts` objects only describe endpoints; fetch
  and error handling live in `core/api.core.ts`.
- A component never reshapes data: reading goes through a selector, writing
  through an adapter, and a rule that is neither goes to `utils/`.
- Names are English everywhere in the code; user-facing copy follows the
  content language declared above. The one exception is a field name that
  is part of an external API's wire contract.
- No comments in `src/`, with three narrow exceptions (tooling pragmas,
  `utils/` JSDoc, and a one-line external-contract note in
  `adapters/`/`schemas/`) — see
  [.claude/rules/naming-conventions.md](.claude/rules/naming-conventions.md).
- No secrets committed; use `.env.local` (gitignored) and keep `.env.example`
  in sync.

## Code review checklist

- A layer importing upward — `common/` reaching into `app/`, `utils/` into
  anything that renders, `adapters/` or `selectors/` into each other?
- Data shaped inside a component instead of in a selector, an adapter or a
  util?
- A component reading `state.<field>` directly instead of through a
  selector, or building an action object by hand instead of calling the one
  the context exposes?
- A schema holding JSX, a component name, or logic?
- A component calling `fetch`, or a page holding markup that belongs in one
  of its `_components/`?
- A section marked `"use client"` that uses no hook, state or handler?
- A `.tsx` or a `utils/` function without its test, or a test that asserts
  internals instead of what a user sees?
- A fixture declared inline in a test instead of in `__tests__/mocks/`?
- Dead code, unused imports, unused dependencies, leftover `console.log`.

Use `/standards-review` for a pass against this project's own rules and
`/code-review` for a general diff review, before merging.
