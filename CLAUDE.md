# next-core

Reusable Next.js microfrontend **template** — architecture and tooling only,
no business logic, no entities. It's meant to be copied per-microfrontend and
extended with real entities following the layering in
[.claude/rules/responsibility-layers.md](.claude/rules/responsibility-layers.md).
See [README.md](./README.md) for the copy/replicate workflow.

Detailed standards live in `.claude/rules/` — read them before making
structural changes. All of them are state-manager-agnostic **except**
`state-layer.md`, which documents the concrete state-management
implementation for *this specific branch* (see "State management branches"
below):

- [.claude/rules/folder-structure.md](.claude/rules/folder-structure.md)
- [.claude/rules/naming-conventions.md](.claude/rules/naming-conventions.md)
- [.claude/rules/responsibility-layers.md](.claude/rules/responsibility-layers.md)
- [.claude/rules/state-layer.md](.claude/rules/state-layer.md)
- [.claude/rules/styling.md](.claude/rules/styling.md)
- [.claude/rules/testing.md](.claude/rules/testing.md)

## State management branches

This repo keeps parallel `stable/*` branches, each implementing the same
template with a different state manager (e.g. `stable/redux`,
`stable/context`). Only `.claude/rules/state-layer.md` and the state layer's
own source files differ between them — every other rule, folder, and layer
is identical on purpose. When adding a new state-manager branch, copy every
rules file unchanged except `state-layer.md`.

## Common commands

| Command | Purpose |
| --- | --- |
| `npm i` | Install dependencies |
| `npm run dev` | Start the dev server (http://localhost:3000) |
| `npm run build` | Production build |
| `npm run start` | Serve the production build (run after `build`) |
| `npm run lint` | Run ESLint |
| `npm test` | Run the Jest test suite |
| `npm run test:watch` | Run Jest in watch mode |
| `npm run test:coverage` | Run Jest with coverage |
| `npx tsc --noEmit` | Type-check without emitting output |

Matching slash commands live under `.claude/commands/`: `/dev`, `/build`, `/start`, `/lint`, `/typecheck`, `/standards-review`.

## Pre-commit / pre-push hooks

Husky + lint-staged enforce the mechanically-checkable subset of these rules
automatically — they don't replace `/standards-review`'s judgment-based
checks, they catch the deterministic ones before a commit can even happen:

- **`.husky/pre-commit`**: `lint-staged` (ESLint, `--fix`, on staged
  `*.{ts,tsx}` files only) → `npm run typecheck` → `npm run check:standards`.
  Any failure aborts the commit. Runs on every `git commit`, from any tool
  (terminal, IDE, or Claude Code), not just Claude-Code-driven ones.
- **`.husky/pre-push`**: the full `npm test` suite.
- ESLint (`eslint.config.mjs`) enforces, as hard errors: no unused
  imports/locals, no relative-parent (`../`) imports (must use a `@alias`
  instead — [.claude/rules/folder-structure.md](.claude/rules/folder-structure.md)),
  and no `fetch` outside `core/api.core.ts` ([.claude/rules/responsibility-layers.md](.claude/rules/responsibility-layers.md)).
- `scripts/check-standards.mjs` (`npm run check:standards`) checks what
  ESLint can't: `tsconfig.json`'s `paths` and `jest.config.ts`'s
  `moduleNameMapper` declare the same aliases pointing at the same folders,
  every alias target still exists on disk, and every `package.json`
  dependency has a real usage somewhere in `src/` or the root config files
  (with a small allowlist for build tooling, peer runtime deps like
  `react-dom`, and deps required by a documented convention that isn't
  exercised by a test yet).
- What's **not** automated and still needs `/standards-review` or a human:
  responsibility-layer boundary violations ESLint can't express structurally,
  clean-code/duplication judgment calls, and whether `state-layer.md` itself
  still matches the code.

## Architecture at a glance

This project talks to a **separate backend service** over HTTP — there is no
database or server-side business logic in this repo, so the App Router is
used mainly for routing/layout, not for Server Component data fetching:

- **Router**: App Router (`src/app`) — flat, no route groups. There is no auth boundary in this template.
- **State**: one state layer per domain entity, owning that entity's state and exposing a read/action interface to the UI. The concrete mechanism (Redux, Context + `useReducer`, etc.) is branch-specific — see [.claude/rules/state-layer.md](.claude/rules/state-layer.md).
- **Persistence layer**: `src/core/api.core.ts` (`request()`) is the only place that calls `fetch`. Every entity's state layer calls it directly, passing that entity's `config/api/<entity>.config.ts` config. Never call `fetch` directly from a component.
- **Data flow**: Page/component → state layer's public interface → `request()` → backend → state layer updates its state → UI re-renders. See [.claude/rules/responsibility-layers.md](.claude/rules/responsibility-layers.md) for the full pipeline.
- **Forms**: declarative `FieldConfig[]` schemas (`schemas/<entity>/form.schema.ts`) rendered by a generic `FormBuilder` — this is the convention to follow once a form is needed, not something already built in this template.
- **Tables**: declarative `DataTableColumn[]` schemas (`schemas/<entity>/table.schema.tsx`) rendered by a generic `DataTable` component — same status, convention not yet built.
- **Auth**: none in this template. If a microfrontend built from this template needs auth, add it there — don't reintroduce it here.
- Path aliases (see `tsconfig.json`): `@components/*`, `@schemas/*`, `@shared/*` → `src/types/*`, `@utils/*`, `@constants/*`, `@config/*`, `@core/*`, `@errors/*` are shared by every branch. The state layer's own aliases are branch-specific — see [.claude/rules/state-layer.md](.claude/rules/state-layer.md).

## Good practices

- Keep this repo free of business logic and entities — it's a template, not a feature to build on. Real business logic belongs in the microfrontend created from this template, not here.
- TypeScript strict mode is on; avoid `any` — use `unknown` + narrowing or a real type at I/O boundaries (API responses, form input).
- Every new entity gets its own file per layer (types, config, and whatever [.claude/rules/state-layer.md](.claude/rules/state-layer.md) prescribes for the state layer) — don't add a second entity's logic into an existing file.
- `config/api/<entity>.config.ts` objects only describe endpoints and response shapes; no fetch/error-handling logic duplicated there — that all lives in `core/api.core.ts`.
- The state layer exposes named actions (`fetchX`, `addX`, `editX`, `removeX`), never its raw internal update mechanism (dispatch, store, setter) — components should not know how state actually gets updated internally.
- No secrets committed; use `.env.local` (gitignored) for real values, keep `.env.example` in sync when adding new env vars.

## Code review checklist

- New entity added without following the type → config → state layer → page layering?
- A component calling `fetch` directly, or reaching into the state layer's internals, instead of going through its public interface?
- Business logic (domain rules, calculations, real data) leaking into this template repo?
- Missing loading/error handling in a new state-layer action?
- Form/table built by hand instead of `FormBuilder`/`DataTable` + a schema?
- Dead code, unused imports, unused dependencies, leftover `console.log`.

Use `/standards-review` for a pass against this project's own rules
(naming, folders, responsibility layers, import/dependency hygiene,
path-alias registration), and `/code-review` for a general diff review,
before merging.

## Testing

- Tests live in `src/__tests__/`, mirroring `src/` (e.g. `__tests__/core/api.core.test.ts`).
- Test the state layer through its public interface only — see [.claude/rules/testing.md](.claude/rules/testing.md) for the general rule and [.claude/rules/state-layer.md](.claude/rules/state-layer.md) for this branch's concrete pattern.
- Test `request()` by mocking `global.fetch`, asserting method/URL/body and error → `ApiError` mapping — see `__tests__/core/api.core.test.ts` for the pattern.
- Pure utils (`utils/*.util.ts`) get plain input/output tests.
- Run `npm test` and `npx tsc --noEmit` before considering a change done.
