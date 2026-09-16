# State layer: none on this branch (`main`)

This is the **one rules file that differs between this template's
branches**. [[folder-structure]], [[naming-conventions]],
[[responsibility-layers]], [[styling]] and [[testing]] describe the state
layer as a pluggable concept with a fixed contract; this file says what
fills it. On `main`, nothing does: this branch is the fork point, and the
example renders its structure without data.

## What that means here

- There is no `actions/`, `slices/`, `selectors/` or `store.ts`, and none of
  the aliases that point at them (`@actions/*`, `@slices/*`,
  `@selectors/*`, `@store`). Where another rules file names those folders,
  it is describing what a branch *with* a state layer has.
- `app/providers.tsx` is a pass-through. It is the one place a concrete
  implementation wraps the tree.
- The example's pages hold their data in a module-level placeholder
  (`const characters = [] as Character[]`), so everything around it — the
  page, its sections, its schema, its components and their styles — is
  complete, and only the source of the data is missing.
- Everything that is not state already works: `core/api.core.ts` performs
  the request, `config/api/` declares the endpoints, `adapters/` shapes what
  goes out, `utils/` holds the rules, `schemas/` holds the content.

## What a state layer must provide

A branch that wires one up satisfies this contract, whatever the mechanism:

- **Read** — a hook or selector a component calls, never the raw store. Its
  selectors format service data into what the component renders, per
  [[responsibility-layers]].
- **Write** — a named action a component dispatches, never a setter or
  reducer reached into from the UI. What it sends has already been shaped by
  an adapter.
- **One call into `core/api.core.ts`'s `request()`**, passing that service's
  `config/api/<service>.config.ts`. The state layer is its only caller.
- **Translation of pending, success and error into the state it owns**, so a
  component renders feedback from state and never from a promise.

## Forking a branch with a concrete implementation

1. Add the layer's own folders and files, and replace this file with one
   documenting them: what each file owns, its naming, its exports and its
   public interface.
2. Register the aliases the layer needs in `tsconfig.json` and
   `jest.config.ts`, keeping the two in sync.
3. Wrap the tree in `app/providers.tsx`.
4. Replace the placeholders in the example's pages with reads through the
   public interface, and add the actions that fetch.
5. Leave every other rules file untouched. If one of them needs a change,
   it is a change for every branch.

The state layer's own files get no test of their own — see [[testing]].
