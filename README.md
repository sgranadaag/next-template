# next-core

Reusable Next.js microfrontend template. It contains the full architectural
skeleton used across our microfrontends — config, a pluggable state layer,
UI kit, styling system, testing setup — plus one worked example entity
(`example`, backed by the Rick and Morty API) that demonstrates the layering
end to end, minus a concrete state manager. Add your real entity following
the layering below.

This is the **core** branch: it has no state manager wired up on purpose.
Parallel `stable/*` branches (e.g. `stable/redux`, `stable/context`) fork
from here and each fill in `.claude/rules/state-layer.md` plus that layer's
own source files — see "State management branches" in
[CLAUDE.md](./CLAUDE.md).

## Stack

- **Next.js (App Router)** + React + TypeScript (strict)
- **State**: no state manager on this branch — `src/app/providers.tsx` and
  the `example` pages are scaffolds a forked branch fills in. See
  [.claude/rules/state-layer.md](.claude/rules/state-layer.md) for the
  public-interface contract any implementation must satisfy.
- **Persistence layer**: `src/core/api.core.ts` exports a single `request()`
  fetch wrapper. Each entity declares its `baseUrl`/endpoints in
  `config/api/<entity>.config.ts` and calls `request()` from its async thunk
  actions — this is the only place `fetch` is called
- **Styling**: SCSS only (BEM-ish class names)
- **Testing**: Jest + React Testing Library
- **Containerization**: multi-stage `Dockerfile` (dev / builder / production, standalone output)

## Getting started

```bash
npm i
cp .env.example .env.local   # point NEXT_PUBLIC_API_URL at your backend
npm run dev                  # http://localhost:3000
```

The app boots at `/` with a placeholder home page and a `/example` route
whose UI demonstrates the config → state layer → page flow, but reads from
hardcoded placeholder values since no state manager is wired up on this
branch. Point `NEXT_PUBLIC_API_URL` at your backend, then either check out a
`stable/*` branch with the state manager you want, or implement your own
following [.claude/rules/state-layer.md](.claude/rules/state-layer.md), to
see the stack working end to end. This template has no auth — add your own
if the microfrontend needs one.

## How to use this as a template for a new microfrontend

1. Pick a starting point: this `main` branch (no state manager) if you're
   about to implement one from scratch, or an existing `stable/*` branch
   (e.g. `stable/redux`) if one already matches what you want.
2. Copy that branch's folder to the new project's location and rename it in
   `package.json`.
3. Update `.env.example` / `.env.local` with the new service's API URL.
4. Remove the `example` entity (`config/api`, `types`, `app/example`,
   `styles/pages` files, plus whatever [.claude/rules/state-layer.md](./.claude/rules/state-layer.md)
   prescribes for the state layer) and add your real entity, one file per
   layer:
   - `types/<entity>.types.ts`
   - `config/api/<entity>.config.ts` (`IApiConfig`: `baseUrl` + `endpoints` map)
   - whatever state-layer file(s) [.claude/rules/state-layer.md](./.claude/rules/state-layer.md) prescribes
   - `app/<entity>/page.tsx`, `app/<entity>/[id]/page.tsx`
5. Keep the theme and layout scaffolding as-is unless the new project needs
   something different. Add auth only if that specific microfrontend needs it.
6. Run `npm test` and `npx tsc --noEmit` before shipping.

See [CLAUDE.md](./CLAUDE.md) for commands and high-level conventions, and
`.claude/rules/` for the detailed standards (folder structure, naming,
responsibility layering, styling, testing) this template enforces.
