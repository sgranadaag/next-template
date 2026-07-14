# next-core

Reusable Next.js microfrontend **template** — architecture and tooling only,
no business logic, no entities. It's meant to be copied per-microfrontend and
extended with real entities following the layering in
[.claude/rules/responsibility-layers.md](.claude/rules/responsibility-layers.md).
See [README.md](./README.md) for the copy/replicate workflow.

Detailed standards live in `.claude/rules/` — read them before making
structural changes:

- [.claude/rules/folder-structure.md](.claude/rules/folder-structure.md)
- [.claude/rules/naming-conventions.md](.claude/rules/naming-conventions.md)
- [.claude/rules/responsibility-layers.md](.claude/rules/responsibility-layers.md)
- [.claude/rules/styling.md](.claude/rules/styling.md)
- [.claude/rules/testing.md](.claude/rules/testing.md)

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

Matching slash commands live under `.claude/commands/`: `/dev`, `/build`, `/start`, `/lint`, `/typecheck`.

## Architecture at a glance

This project talks to a **separate backend service** over HTTP — there is no
database or server-side business logic in this repo, so the App Router is
used mainly for routing/layout, not for Server Component data fetching:

- **Router**: App Router (`src/app`) — flat, no route groups. There is no auth boundary in this template.
- **State**: React Context + `useReducer` per domain (`src/context/*.context.tsx`) — not Redux/Zustand, not Server Actions.
- **Persistence layer**: `src/core/api.core.ts` (`ApiCore`) is the only place that calls `fetch`. Every domain service in `src/services/` extends it. Never call `fetch` directly from a component or hook.
- **Data flow**: Page → hook (`hooks/use<Entity>.hook.ts`) → context (`context/<entity>.context.tsx`) → service (`services/<entity>.service.ts`) → `ApiCore` → backend.
- **Forms**: declarative `FieldConfig[]` schemas (`schemas/<entity>/form.schema.ts`) rendered by the generic `FormBuilder` (`components/ui/formBuilder/`) + `useForm` hook — don't hand-roll form state per page.
- **Tables**: declarative `DataTableColumn[]` schemas (`schemas/<entity>/table.schema.tsx`) rendered by the generic `DataTable` component.
- **Auth**: none in this template. If a microfrontend built from this template needs auth, add it there — don't reintroduce it here.
- Path aliases (see `tsconfig.json`): `@/*`, `@components/*`, `@hooks/*`, `@schemas/*`, `@services/*`, `@context/*`, `@shared/*` → `src/types/*`, `@utils/*`, `@constants/*`, `@core/*`, `@errors/*`.

## Good practices

- Keep this repo free of business logic and entities — it's a template, not a feature to build on. Real business logic belongs in the microfrontend created from this template, not here.
- TypeScript strict mode is on; avoid `any` — use `unknown` + narrowing or a real type at I/O boundaries (API responses, form input).
- Every new entity gets its own file per layer (types/service/context/hook/schemas) — don't add a second entity's logic into an existing file.
- `ApiCore` subclasses only describe endpoints and response shapes; no fetch/error-handling logic duplicated in services.
- Contexts expose actions (`fetchX`, `addX`, `editX`, `removeX`), never raw `dispatch` — components/hooks should not know the action types.
- No secrets committed; use `.env.local` (gitignored) for real values, keep `.env.example` in sync when adding new env vars.

## Code review checklist

- New entity added without following the type → service → context → hook → schema → page layering?
- A component calling `fetch`/a service directly instead of going through its hook/context?
- Business logic (domain rules, calculations, real data) leaking into this template repo?
- Missing loading/error handling in a new context action?
- Form/table built by hand instead of `FormBuilder`/`DataTable` + a schema?
- Dead code, unused imports, leftover `console.log`.

Use `/code-review` for an automated pass before merging.

## Testing

- Tests live in `src/__tests__/`, mirroring `src/` (e.g. `__tests__/hooks/useForm.hook.test.ts`).
- Unit-test hooks with `renderHook`/`act` from `@testing-library/react`; don't render a full page to test hook logic.
- Test `ApiCore`/services by mocking `global.fetch`, asserting method/URL/body and error → `ApiError` mapping — see `__tests__/services/apiClient.test.ts` for the pattern.
- Pure utils (`utils/*.util.ts`) get plain input/output tests.
- Run `npm test` and `npx tsc --noEmit` before considering a change done.
