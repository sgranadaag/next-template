---
description: Verify the project follows .claude/rules/ (responsibility layers, folder structure, naming, state layer, styling, testing), clean-code/separation-of-concerns quality, and repo hygiene (unused imports, unused dependencies, path-alias registration) — independent of which state manager the current branch uses.
---

Review the current implementation against this project's own standards, not
generic style opinions. Read every file under `.claude/rules/` first —
including `state-layer.md`, which documents the concrete state-management
implementation for *this* branch — they are the source of truth, not any
assumption about the codebase from earlier in the conversation or from a
different branch.

Note: the `.husky/pre-commit` hook already runs ESLint (unused
imports/locals, no relative-parent imports, no `fetch` outside
`core/api.core.ts`) and `scripts/check-standards.mjs` (alias-registration
sync, unused dependencies) on every commit — see CLAUDE.md's "Pre-commit /
pre-push hooks" section. Still re-verify those mechanically, don't skip
them, but the highest-value part of this review is what that automation
*can't* judge: the direction of dependency, the declaration pipeline,
clean-code/duplication calls, and whether `state-layer.md` itself still
matches the code.

## 1. Rule conformance

For every source file under `src/` (test files get their own check under
"Testing", not here):

- **Naming & folder placement** — does the file's suffix and folder match
  `naming-conventions.md` / `folder-structure.md`? Flag the wrong suffix,
  the wrong folder, a single component wrapped in a same-name folder, or
  logic for two entities mixed into one file.
- **Direction of dependency** — read the imports of every file in
  `schemas/`, `adapters/`, `utils/`, `common/` and the state layer against
  the invariants in `responsibility-layers.md`: nothing below `app/`
  importing it, `schemas/` importing a component or the state layer,
  `adapters/` importing `schemas/`, `utils/` importing `schemas/` or
  anything that renders, the state layer importing `schemas/` or
  `adapters/`.
- **Declaration pipeline** — flag:
  - a schema carrying JSX, a field typed `ReactNode`, or a schema naming a
    component instead of a render type;
  - a render type branched on outside its Builder, or a registry typed
    `Partial<Record<…>>` or keyed by `string` where an enum exists;
  - a family member special-cased in a shared renderer, or given a
    component of its own;
  - two members sharing an adapter or a schema file;
  - a member definition passed as a prop from a Server Component to a
    Client Component;
  - an adapter that can throw on a missing or malformed payload, or a
    payload field read anywhere outside an adapter.
- **Responsibility boundaries** — walk the layer table's "Must NOT do"
  column: `fetch(` outside `core/api.core.ts`, a component importing the
  state layer's internals instead of its public interface, logic inside a
  `config/api/*.config.ts`, backend data shaped inline in a component.
- **State layer specifics** — check the implementation against
  `state-layer.md`'s concrete file list, naming, export pattern, and public
  interface. This is the one rules file expected to be branch-specific —
  don't flag its content as wrong just because it differs from another
  branch; only flag code that doesn't match what *it* currently says.
- **Server vs. Client** — a `page.tsx` marked `"use client"`, or a section
  marked client that uses no hooks, state or handlers.
- **Comments** — any comment under `src/` outside the three exceptions in
  `naming-conventions.md`, and any exported `utils/` function without its
  JSDoc block.
- **Styling** — spot-check new or changed components against `styling.md`:
  the BEM block named for the component that emits it, tokens instead of
  hardcoded values, no inline `style` prop, data-derived modifiers built
  through `toModifier`.

## 2. Clean code / quality

Independent of the rules files — general code quality:

- Dead code: unused exports, functions never called, commented-out blocks,
  orphaned files left behind after a refactor.
- Duplicated logic that should be a shared util — check `utils/` and
  `core/` first before proposing a new abstraction; a util that exists but
  nobody delegates to is itself a finding. Duplication *between family
  members* is deliberate (see `responsibility-layers.md`) and is not a
  finding.
- Functions or components doing more than one job.
- Misleading names, typos in identifiers, inconsistent casing.
- Error handling: swallowed errors, missing loading/error states on a new
  state-layer action, a fetch-on-mount effect that would refetch on every
  failure.

## 3. Import hygiene

For every file you touch or review:

- Every import is actually referenced in the file — no unused named,
  default, or type-only imports. Don't rely on `npm run typecheck` alone to
  catch this (it only does if `noUnusedLocals`/`noUnusedParameters` are on
  in `tsconfig.json` — check first); when in doubt, read the file.
- No relative `../` imports — every cross-folder import goes through a
  `@alias`, per `folder-structure.md`. A `./` sibling import is fine.
- Type-only imports use `import type` (or an inline `type` specifier)
  consistently with how neighboring files in the same folder do it.

## 4. Path alias registration

- Every alias referenced anywhere in `src/` has a matching entry in
  `tsconfig.json`'s `compilerOptions.paths`.
- `tsconfig.json`'s `paths` and `jest.config.ts`'s `moduleNameMapper` define
  the *same* set of aliases pointing at the *same* folders. A mismatch is a
  real bug, not a style nit — tests would resolve an import differently
  than the app does.
- No alias entry points at a folder that no longer exists (a leftover from
  a deleted layer, e.g. after a state-manager migration).

## 5. Dependency hygiene

- For every package in `package.json`'s `dependencies` and
  `devDependencies`, grep `src/` and the root config files
  (`next.config.ts`, `eslint.config.mjs`, `jest.config.ts`, `jest.setup.ts`)
  for an import of that package name. Flag any with zero matches.
- Exclude packages that are legitimately never imported by name:
  `typescript`, `ts-node`, `eslint` and `eslint-*`, `jest` and `jest-*`,
  `ts-jest`, `sass`, `next`, `react-dom`, `husky`, `lint-staged`, and
  `@types/*` packages that only provide ambient types for a package that
  *is* used.
- Report findings, don't run `npm uninstall` yourself unless asked.

## Testing

- Only `utils/`, `app/`, `common/` and `core/` have dedicated tests, and
  each mirrors its source path as `testing.md` describes.
- **Every family has one member test per member**: count the entries of each
  `schemas/**/<family>.registry.ts` against the files in the matching
  `__tests__/app/<route>/members/`. A member without a test is a finding.
- Component and page tests assert behavior (rendered output, user
  interaction, what `fetch` received) rather than implementation details.
- Connected tests set up the state layer the way `state-layer.md` says
  (on this branch: a fresh store per test).

## Reporting

Group findings by section (1–5 + Testing), most impactful first. For each
finding give: file path, line if applicable, which rule or expectation it
breaks, and a one-line fix suggestion. Don't restate what's already
correct — only report what needs attention. If a rules file itself looks
stale relative to what the code actually does (and it isn't `state-layer.md`
being intentionally branch-specific), say so explicitly instead of forcing
the code to match outdated docs.
