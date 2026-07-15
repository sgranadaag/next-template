# next-core

Reusable Next.js microfrontend template. It contains the full architectural
skeleton used across our microfrontends — config, Redux state pattern, UI
kit, styling system, testing setup — plus one worked example entity
(`example`, backed by the Rick and Morty API) that demonstrates the layering
end to end. Add your real entity following the layering below.

## Stack

- **Next.js (App Router)** + React + TypeScript (strict)
- **State**: Redux Toolkit (`@reduxjs/toolkit` + `react-redux`) — a slice per
  entity, `createAsyncThunk` actions, memoized selectors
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
that fetches Rick and Morty characters through the full
config → action → slice → selector → page flow. Point `NEXT_PUBLIC_API_URL`
at your backend and swap in your own entity to see the stack working end to
end. This template has no auth — add your own if the microfrontend needs one.

## How to use this as a template for a new microfrontend

1. Copy this folder to the new project's location and rename it in `package.json`.
2. Update `.env.example` / `.env.local` with the new service's API URL.
3. Remove the `example` entity (`actions`, `slices`, `selectors`,
   `constants/slices`, `config/api`, `types`, `app/example`, `styles/pages`
   files) and add your real entity, one file per layer:
   - `types/<entity>.types.ts`
   - `config/api/<entity>.config.ts` (`IApiConfig`: `baseUrl` + `endpoints` map)
   - `constants/slices/<entity>.constant.ts` (slice name + action type strings)
   - `actions/<entity>.action.ts` (`createAsyncThunk`s calling `request()`)
   - `slices/<entity>.slice.ts` (`createSlice`, register in `slices/index.ts`)
   - `selectors/<entity>.selector.ts`
   - `app/<entity>/page.tsx`, `app/<entity>/[id]/page.tsx`
4. Keep the theme and layout scaffolding as-is unless the new project needs
   something different. Add auth only if that specific microfrontend needs it.
5. Run `npm test` and `npx tsc --noEmit` before shipping.

See [CLAUDE.md](./CLAUDE.md) for commands and high-level conventions, and
`.claude/rules/` for the detailed standards (folder structure, naming,
responsibility layering, styling, testing) this template enforces.
