# Responsibility layers

Every layer has one owner and one direction. This file says what each layer
is responsible for, in the abstract — it names no feature, and no feature
should need an amendment to it. If a new flow does not fit here, the flow is
wrong before the rule is.

Data crosses the app twice, and each crossing has its own transformer:

```
reading                                   writing

service payload                           what the user filled in
   │  actions/ ── request() ──► backend      │  the component holds it
   ▼                                          ▼
slices/  (state, as the service sent it)   adapters/<entity>.adapter.ts
   │                                          │  component data -> the shape
   ▼                                          ▼  the service expects
selectors/<entity>.selector.ts             actions/<entity>.action.ts
   │  service data -> what the page renders   │  calls request()
   ▼                                          ▼
component                                  core/api.core.ts ──► backend
```

**Selectors are the read-side formatter, adapters are the write-side
transformer, and the rendering component calls both.** That symmetry is the
point: a component never reshapes data inline, in either direction, and the
state layer never knows what a screen needs.

## Layer table

| Layer | Owns | Must NOT do |
| --- | --- | --- |
| `app/**/page.tsx` | Route params, metadata, and composing the page out of its `_components/` | Hold markup for more than its own composition; call `request`/`fetch`; shape data inline |
| `app/**/_components/` + `common/**` | Rendering; reading state through selectors; handing user input to an adapter and dispatching the result | Call `request`/`fetch`; hold business state in local `useState`; shape or derive data inline instead of through a selector, an adapter or a util |
| `selectors/` | Reading one entity's state back out **and formatting it into what a component renders** — picking fields, combining them, deriving values | Touch React; fetch; cause a side effect; know which component reads it |
| `adapters/` | Turning what a component holds into the shape the persistence layer expects, and nothing else. Pure, total over missing input | Import React or JSX; fetch; read state; decide anything about presentation |
| **State layer** (`actions/`, `slices/`, concrete shape in [[state-layer]]) | One entity's state; calling `core/api.core.ts`'s `request()` with that service's config; translating pending/success/error into state | Format data for a screen (that is the selector's job); reshape what it sends (that is the adapter's); contain UI or routing logic |
| `schemas/` | The content a component renders: text and structure, as data | Contain JSX, name a component, or hold logic |
| `utils/` | Pure, stateless functions: business rules extracted out of components, formatters, parsers | Hold state; touch React; import from `app/` or `common/` |
| `config/api/<service>.config.ts` | `baseUrl` + `endpoints` — a plain data object | Contain functions, conditionals or any logic |
| `core/api.core.ts` (`request`) | The **only** place `fetch` is called: resolving the endpoint, filling params, setting headers, mapping failures to `ApiError` | Know any specific entity, endpoint name, config instance or state manager |
| `types/`, `constants/`, `errors/`, `styles/` | Shapes, fixed values, error classes and CSS | Import anything above them |

Presentational components (`common/ui/**`) receive data and callbacks as
props only — they never read state themselves. If a component needs live
data, that wiring happens in the page or in one of its sections.

## The direction of dependency

```
app/  ──►  common/  ──►  schemas/  ──►  types/
  │           │                          ▲
  ├──► selectors/ ──► slices/ ──► actions/ ──► core/ ──► config/
  │                                                         │
  └──► adapters/ ─────────────► utils/ ────────────────────►┘
```

- **Nothing below `app/` imports from `app/`.**
- **`common/` never imports the state layer**, an adapter or a selector: it
  is given what it renders.
- **`adapters/` and `selectors/` never import each other**, and neither
  imports anything that renders.
- **`utils/` imports nothing that renders and nothing that fetches.**
- **`core/api.core.ts` knows no entity.**

When a layer needs something from a layer above it, the dependency is
inverted with a name — a prop, a callback, a constant — never an import.

## Server vs. Client, per section

A `page.tsx` is a Server Component and stays one: it resolves its params,
exports its metadata and composes its sections. A section becomes
`"use client"` only when *that section* needs hooks, state or event
handlers — never a whole page because one of its parts does.

## When adding an entity

Build it in the order the data flows, and stop at the layer that is actually
needed — an entity that only reads never gets an adapter:

1. `types/<entity>/<entity>.types.ts` — what the service sends and what the
   screen needs.
2. An endpoint key in the right `config/api/<service>.config.ts`.
3. Whatever [[state-layer]] prescribes, plus a selector per value a screen
   reads.
4. An adapter, if the entity sends anything back.
5. A schema, if the screen renders fixed content.
6. The route: `app/<entity>/page.tsx` and its `_components/`.

Skipping a layer — calling `request` from a page, shaping a payload inside a
component, dispatching a raw form value — is the most common review finding
in this codebase.
