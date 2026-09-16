# Testing

Jest + React Testing Library, jsdom environment. Tests live in
`src/__tests__/`, never beside the file they test.

## What gets a test

Two things, and only these two:

- **Components** — every `.tsx` that renders: `common/ui/`, `common/layout/`,
  `common/hocs/` and each route's `_components/`.
- **Business logic** — every exported function in `utils/`.

Everything else is persistence and wiring: `actions/`, `slices/`,
`selectors/`, `config/api/`, `core/api.core.ts`, `store.ts` and `page.tsx`
get **no test of their own**. They are exercised through the components that
read them, and testing them directly only pins the framework's behavior.

A `.hook.ts` has no test of its own either: it is proven through the
component that calls it.

## Structure

```
__tests__/
  app/<page>/index.test.tsx     the page and its components
  app/<page>/detail.test.tsx    that page's subpage and its components
  common/ui/<name>.test.tsx     mirrors common/ exactly
  common/layout/<name>.test.tsx
  common/hocs/<name>.test.tsx
  utils/<name>.test.ts          mirrors utils/
  mocks/
    app/<name>.mock.ts          fixtures for app tests
    common/<name>.mock.ts
    utils/<name>.mock.ts
```

- **`common/` and `utils/` mirror the source tree**, file for file.
- **`app/` groups by page, not by file**: one folder per page, holding one
  file per page or subpage — `index` for the route itself, `<subpage>` for
  each `[param]` page under it. Every component of that page is tested in
  its file, one `describe` per component.
- **Test files carry no layer suffix**: `button.test.tsx`, not
  `button.component.test.tsx`.

## Mocks

Every fixture a test renders or feeds lives in `__tests__/mocks/`, one file
per mock, named `<name>.mock.ts` and exporting a `SCREAMING_SNAKE_CASE`
value suffixed `_MOCK`. Tests import them through `@mocks/*`; a test never
declares a fixture inline where another test could reuse it, and never
imports one with a relative `../` path.

A mock stands in for what a service or a caller provides — a payload, a
schema, a config. It is not a copy of the app's real content: a test that
asserts against the real schema breaks every time the copy changes.

## Patterns

- Assert what a user sees or what the component received:
  `getByRole("link", { name: … })` over a test id, rendered text over
  internal shape.
- A util that encodes a rule over a range of inputs gets a table-driven
  test (`it.each`), not one example.
- A component that reads state is tested through the section that renders
  it, with the state layer's data handed in as props or through a mocked
  module — never by reaching into the store.
- Replace a module, not a behavior: when a component reads a schema
  directly, `jest.mock` that module with the matching `@mocks/*` file.

## Verifying a change

A change is done when all of these pass:

```
npm run typecheck
npm run lint
npm run check:standards
npm test
npm run build
```

plus a look in `npm run dev` for anything with a visual or interactive
surface.

`npm run build` and `npm run dev` share `.next/`, and it also holds the
route types `tsc` checks — a typecheck error about a route that no longer
exists means `.next/` is stale, so rebuild or delete it.
