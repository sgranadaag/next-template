# State layer: unimplemented (core branch)

This is the **one rules file that differs between `stable/*` branches**.
[[folder-structure]], [[naming-conventions]], [[responsibility-layers]], and
[[testing]] describe the state layer only in the abstract, as a pluggable
concept with a fixed public contract; a concrete `stable/*` branch (e.g.
`stable/redux`, using Redux Toolkit; `stable/context`, using React Context +
`useReducer`) fills in that contract here and in its own source files —
every other rules file stays byte-for-byte the same, because the pipeline
in [[responsibility-layers]] doesn't change, only what implements one box
in it.

This `main` branch is the fork point: no state manager is wired up. This
file documents the contract every implementation must satisfy, not a
concrete shape — when forking a new `stable/*` branch, replace this file
with one documenting that implementation's concrete files, exports,
naming, and path aliases, at the same level of detail this section
describes in the abstract.

## What a state layer must provide, per entity

Whatever the concrete mechanism, one entity's state layer must supply:

- A way to **read** its owned state (loading/error/data) from `app/**/page.tsx`
  and `components/**`, without exposing its internal update mechanism.
- A way to **write** to it — trigger a fetch, clear a value, etc. — again
  without exposing dispatch/setters/reducers directly.
- A call into `core/api.core.ts`'s `request()`, passing that entity's
  `config/api/<x>.config.ts`, to actually hit the backend.
- Translation of the request's pending/success/error into the state it owns.

## Public interface (what [[responsibility-layers]] calls "the state layer's public interface")

- **Read**: some hook/selector pair the UI calls — never the state layer's
  raw internal store/state object.
- **Write**: some action/dispatch pair the UI calls — never a raw
  reducer/setter reached into directly.
- Pages/components never import from the state layer's internal
  implementation files directly, and never touch its store/context/atoms
  beyond the public read/write pair.

## Registration point

`app/providers.tsx` (currently a plain pass-through, see its own comment)
is where a concrete implementation wraps the tree — a `<Provider>`, a
custom Context provider, or nothing at all if the mechanism needs no
top-level wiring.

## Naming, export pattern, testing, path aliases

Left to the concrete `stable/*` branch to define, following the general
patterns in [[naming-conventions]] and [[testing]] (state-shape interfaces
prefixed `I`, tests exercised only through the public interface with
`global.fetch` mocked, never through internal reducers/thunks/setters). A
concrete branch should also list here any state-layer-only path aliases it
adds to `tsconfig.json`/`jest.config.ts` — see [[folder-structure]].
