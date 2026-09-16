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
state-manager-agnostic **except** `state-layer.md`, which documents this
branch's concrete state implementation:

- [.claude/rules/responsibility-layers.md](.claude/rules/responsibility-layers.md) — **start here**: what each layer owns, the direction of dependency, and the patterns that fall out of it
- [.claude/rules/folder-structure.md](.claude/rules/folder-structure.md)
- [.claude/rules/naming-conventions.md](.claude/rules/naming-conventions.md)
- [.claude/rules/state-layer.md](.claude/rules/state-layer.md)
- [.claude/rules/styling.md](.claude/rules/styling.md)
- [.claude/rules/testing.md](.claude/rules/testing.md)

## State management branches

The template keeps parallel branches that implement the same architecture
with a different state manager: `main` (none wired up — the fork point),
`stable/redux` (Redux Toolkit) and `stable/context` (React Context +
`useReducer`). Only `.claude/rules/state-layer.md`, the state layer's own
source files and their path aliases differ between them — every other rule,
folder and layer is identical on purpose. A change to anything else is made
on every branch; a new state-manager branch copies every rules file
unchanged except `state-layer.md`.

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
  the direction of dependency, the declaration pipeline (schemas without
  JSX, exhaustive Builders, independent members), clean-code judgment
  calls, and whether `state-layer.md` still matches the code.

## Architecture at a glance

A microfrontend built from this template talks to **separate backend
services** over HTTP — no database, no server-side business logic — so the
App Router is used for routing, layout and metadata, not for Server
Component data fetching:

- **Router**: App Router (`src/app`), flat, no route groups. A `page.tsx` is
  a Server Component composing its `_components/` sections; only a section
  that needs hooks is a Client Component.
- **State**: one state layer per backend service, owning its entities'
  state and exposing a read/action interface. Redux Toolkit on this branch
  — see [.claude/rules/state-layer.md](.claude/rules/state-layer.md).
- **Persistence**: `src/core/api.core.ts` (`request()`) is the only place
  that calls `fetch`, fed by `config/api/<service>.config.ts`.
- **Adapters**: `src/adapters/<entity>/<member>/` is the boundary in both
  directions, one file per direction, pure and total.
- **Schemas**: `src/schemas/<entity>/` declare, as data, what a generic
  renderer draws — marked text (`**bold**`, `[label](url)`) and a render
  type a Builder maps to a component, never JSX.
- **Families**: routes that differ only in their data are one renderer plus
  one definition per member, resolved out of a registry.
- **Shared UI**: `common/ui/` (presentational, flat), `common/layout/`
  (with Builders per piece), `common/hooks/`, `common/hocs/`.
- Path aliases: `@app/*`, `@common/*`, `@schemas/*`, `@adapters/*`,
  `@shared/*` → `src/types/*`, `@utils/*`, `@constants/*`, `@config/*`,
  `@core/*`, `@errors/*`, plus this branch's state aliases `@store`,
  `@slices/*`, `@actions/*`, `@selectors/*`.

## The worked example

The `example` entity reads the public Rick and Morty API and exists to
exercise every rule at once — it is the reference a new entity is built
against, not a feature:

| Route | What it demonstrates |
| --- | --- |
| `/example` | A single-section Server Component page reading a family registry |
| `/example/[resource]` | A family: one list renderer for three members (`character`, `location`, `episode`), each with its own adapter and schemas |
| `/example/[resource]/[id]` | A render-type Builder (`FIELD_COMPONENTS`), marked text through `RichText`, and a stale-response guard in the state layer |

Its files: `config/api/example.config.ts`, `constants/example.constant.ts`,
`types/example/`, `actions/`, `slices/` and `selectors/example.*`,
`adapters/example/`, `schemas/example/`, `utils/example.util.ts`,
`app/example/`, `styles/pages/example/`, the matching `__tests__/`, the
`Example` link in `schemas/navigation/header.schema.ts`, and the image host
in `next.config.ts`. Removing the example means removing exactly those and
its line in `slices/index.ts`.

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
- The state layer exposes named actions (`GET_X`, `SEND_X`), never its raw
  update mechanism.
- Names are English everywhere in the code; user-facing copy follows the
  content language declared above. The one exception is a field name that
  is part of an external API's wire contract.
- No comments in `src/`, with three narrow exceptions (tooling pragmas,
  `utils/` JSDoc, and a one-line external-contract note in
  `schemas/`/`adapters/`) — see
  [.claude/rules/naming-conventions.md](.claude/rules/naming-conventions.md).
- No secrets committed; use `.env.local` (gitignored) and keep `.env.example`
  in sync.

## Code review checklist

- A layer importing upward — `schemas/` reaching into `app/`, `adapters/`
  into `schemas/`, `utils/` into `schemas/`, anything below `app/`
  importing from it?
- A schema carrying JSX, or naming a component instead of a render type?
- A member of a family special-cased in the shared renderer, given a
  component of its own, or sharing an adapter or schema file with another?
- A member definition passed from a Server Component to a Client Component?
- A component calling `fetch` directly, or reaching into the state layer's
  internals?
- An adapter written against an old screen instead of against the contract
  at each end, or one that can throw on a malformed payload?
- Missing loading/error handling in a new state-layer action?
- A family member with no test of its own?
- Dead code, unused imports, unused dependencies, leftover `console.log`.

Use `/standards-review` for a pass against this project's own rules and
`/code-review` for a general diff review, before merging.
