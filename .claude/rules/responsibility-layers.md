# Responsibility layers

Strict one-directional data flow. Each layer only talks to the one directly
below it — never skip a layer, never call sideways.

```
page.tsx  →  hook (hooks/)  →  context (context/)  →  service (services/)  →  ApiCore (core/)  →  backend
```

| Layer | Responsibility | Must NOT do |
| --- | --- | --- |
| `app/**/page.tsx` | Compose hooks + presentational components; route-level layout | Call `fetch`/services directly; hold business state; contain form/table markup inline |
| `hooks/use<X>.hook.ts` | Read from context, add page-facing conveniences (fetch-on-mount, routing/navigation, filtering) | Talk to `ApiCore`/services directly; hold its own state duplicate of context state |
| `context/<x>.context.tsx` | Own the domain's state via `useReducer`; expose named actions (`fetchX`, `addX`, `editX`, `removeX`) that call the service and dispatch | Contain UI, JSX beyond the `Provider` wrapper, or call `fetch` directly |
| `services/<x>.service.ts` | Describe backend endpoints and response shapes; extend `ApiCore` | Contain React state, JSX, or app-specific business rules — a service is a thin typed wrapper over an endpoint |
| `core/api.core.ts` (`ApiCore`) | The **only** place `fetch` is called: base URL, JSON parsing, error → `ApiError` mapping | Know about any specific entity/endpoint |

Presentational components (`components/ui/**`) receive data and callbacks as
props only — they never import a service, context, or hook. Layout
components (`components/layout/**`) may use hooks (e.g. `Header` uses
`useThemeContext`) because they are structural, not reusable business UI.

When adding a new entity, implement all five layers before wiring the page —
skipping a layer (e.g. calling `exampleService` straight from a component) is
the most common review finding in this codebase; see
[[responsibility-layers]] cross-referenced in the code review checklist in
`CLAUDE.md`.