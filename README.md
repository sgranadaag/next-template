# next-core

Reusable Next.js microfrontend template. It contains the full architectural
skeleton used across our microfrontends — config, layered persistence/state
pattern, UI kit, styling system, testing setup — with **no business logic**
and no entities. Add your first entity following the layering below.

## Stack

- **Next.js (App Router)** + React + TypeScript (strict)
- **State**: React Context + `useReducer` (no Redux/Zustand)
- **Persistence layer**: a single `ApiCore` fetch wrapper (`src/core/api.core.ts`)
  that every domain service extends — this is what talks to the backend
- **Styling**: SCSS only (BEM-ish class names)
- **Testing**: Jest + React Testing Library
- **Containerization**: multi-stage `Dockerfile` (dev / builder / production, standalone output)

## Getting started

```bash
npm i
cp .env.example .env.local   # point NEXT_PUBLIC_API_URL at your backend
npm run dev                  # http://localhost:3000
```

The app boots at `/` with a placeholder home page. Point `NEXT_PUBLIC_API_URL`
at your backend and add your first entity to see the stack working end to
end. This template has no auth — add your own if the microfrontend needs one.

## How to use this as a template for a new microfrontend

1. Copy this folder to the new project's location and rename it in `package.json`.
2. Update `.env.example` / `.env.local` with the new service's API URL.
3. Add your real entity, one file per layer:
   - `types/<entity>.types.ts`
   - `services/<entity>.service.ts` (extends `ApiCore`)
   - `context/<entity>.context.tsx` (`useReducer` + provider + `use<Entity>Context` hook)
   - `hooks/use<Entity>s.hook.ts` (wraps the context, adds fetching/filtering)
   - `schemas/<entity>/form.schema.ts` + `table.schema.tsx` (FormBuilder fields / DataTable columns)
   - `app/<entity>/page.tsx`, `.../new/page.tsx`, `_components/`
   - Register the new provider in `context/app.provider.tsx`
   - Add a nav entry in `constants/navigation.constants.ts`
4. Keep the theme and layout scaffolding as-is unless the new project needs
   something different. Add auth only if that specific microfrontend needs it.
5. Run `npm test` and `npm run lint` before shipping.

See [CLAUDE.md](./CLAUDE.md) for commands and high-level conventions, and
`.claude/rules/` for the detailed standards (folder structure, naming,
responsibility layering, styling, testing) this template enforces.
