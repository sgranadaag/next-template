---
description: Verify the project follows .claude/rules/ (naming, folder structure, responsibility layers, testing, styling, state layer), clean-code/separation-of-concerns quality, and repo hygiene (unused imports, unused dependencies, path-alias registration) — independent of which state manager the current branch uses.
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
sync, unused dependencies) automatically on every commit — see CLAUDE.md's
"Pre-commit / pre-push hooks" section. Still re-verify those mechanically,
don't skip them, but the highest-value part of this review is what that
automation *can't* judge: responsibility-layer boundary violations that
aren't expressible as a lint rule, clean-code/duplication calls, and whether
`state-layer.md` itself still matches the code.

## 1. Rule conformance

For every source file under `src/` (test files get their own check in
section 5, not here):

- **Naming & folder placement** — does the file's suffix and folder match
  `naming-conventions.md` / `folder-structure.md`? Flag files with the wrong
  suffix, the wrong folder, or logic for two entities mixed into one file.
- **Responsibility boundaries** — walk `responsibility-layers.md`'s table
  and its "Must NOT do" column: grep for `fetch(` outside `core/api.core.ts`,
  for a component/page importing the state layer's internals instead of its
  public read/action interface, for business logic leaking into a
  `config/api/*.config.ts` file, etc.
- **State layer specifics** — check the current implementation against
  `state-layer.md`'s concrete file list, naming, export pattern, and public
  interface. This is the one rules file that's expected to be branch-specific
  — don't flag its content as wrong just because it differs from what you've
  seen on another branch; only flag code that doesn't match what *it*
  currently says.
- **Styling** — spot-check new/changed components against `styling.md`
  (BEM-ish classes, `var(--color-*)` not hardcoded hex, no inline `style`
  prop, no CSS-in-JS).

## 2. Clean code / quality

Independent of the rules files — general code quality:

- Dead code: unused exports, functions never called, commented-out blocks,
  orphaned files left behind after a refactor.
- Duplicated logic that should be a shared util/helper — check `utils/`
  and `core/` first before proposing a new abstraction; a util that exists
  but nobody delegates to it is itself a finding.
- Functions/components doing more than one job.
- Misleading names, typos in identifiers, inconsistent casing.
- Error handling: swallowed errors, missing loading/error states on a new
  state-layer action.

## 3. Import hygiene

For every file you touch or review:

- Every import is actually referenced in the file — no unused named,
  default, or type-only imports. Don't rely on `npx tsc --noEmit` alone to
  catch this (it only does if `noUnusedLocals`/`noUnusedParameters` are on
  in `tsconfig.json` — check first); when in doubt, read the file.
- No relative (`../`) imports crossing top-level `src/` folders — every
  cross-folder import goes through a `@alias`, per `folder-structure.md`.
- Type-only imports use `import type` (or an inline `type` specifier)
  consistently with how neighboring files in the same folder already do it
  — don't flag a file for not doing this if the surrounding codebase
  doesn't either.

## 4. Path alias registration

- Every alias referenced anywhere in `src/` (grep for import specifiers
  matching `@[a-zA-Z]+/` or `@[a-zA-Z]+"`) has a matching entry in
  `tsconfig.json`'s `compilerOptions.paths`.
- `tsconfig.json`'s `paths` and `jest.config.ts`'s `moduleNameMapper` define
  the *same* set of aliases pointing at the *same* folders. A mismatch here
  is a real bug, not a style nit — it means tests resolve an import
  differently than the app does, silently passing against the wrong file or
  failing outright.
- No alias entry points at a folder that no longer exists (a leftover from
  a deleted layer, e.g. after a state-manager migration).

## 5. Dependency hygiene

- For every package in `package.json`'s `dependencies` and
  `devDependencies`, grep `src/` (and root config files: `next.config.ts`,
  `eslint.config.mjs`, `jest.config.ts`, `jest.setup.ts`) for an import of
  that package name. Flag any with zero matches anywhere.
- Exclude from that check packages that are legitimately never imported by
  name: `typescript`, `eslint` and `eslint-*`, `jest` and `jest-*`,
  `ts-jest`, `sass` (consumed by the Next.js build pipeline, not imported),
  `next` itself, and `@types/*` packages that only provide ambient types
  for a package that *is* used.
- Report findings, don't run `npm uninstall` yourself unless asked —
  confirm zero usages and name the exact package(s) so the user can decide.

## Testing coverage check

- Does every entity's state layer have the test coverage `testing.md` (in
  general) and `state-layer.md` (concretely, for this branch) require?
- Do component/page tests assert behavior (rendered output, user
  interaction) rather than implementation details?

## Reporting

Group findings by section (1–5 + testing) above, most-impactful first. For
each finding give: file path, line if applicable, which rule or expectation
it breaks, and a one-line fix suggestion. Don't restate what's already
correct — only report what needs attention. If a rules file itself looks
stale relative to what the code actually does (and it isn't `state-layer.md`
being intentionally branch-specific), say so explicitly instead of forcing
the code to match outdated docs.
