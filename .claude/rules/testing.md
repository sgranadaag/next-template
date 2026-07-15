# Testing

Jest + React Testing Library, jsdom environment. Tests live in
`src/__tests__/`, mirroring the `src/` tree — never co-locate a test next to
its source file in this project.

- **`core/api.core.ts` (`request`)** (`__tests__/core/api.core.test.ts`): mock `global.fetch` with `jest.fn()`. Assert the resolved URL (built from an `IApiConfig` + endpoint key), the method, and the body/query-param handling (`isQueryString` → merged into the URL, otherwise JSON-stringified into the body). Also cover the error → `ApiError(status, message)` path and the "endpoint key not registered" throw. Don't hit a real network.
- **`reducers/<x>.reducer.ts`** (`__tests__/reducers/<x>.reducer.test.ts`): call the exported reducer directly with plain action objects — no provider needed. Cover the initial state and every action in the entity's action union (loading/error toggling included), plus the default branch returning the same state reference for an unrecognized action.
- **`context/<x>.context.tsx`** (`__tests__/context/<x>.context.test.tsx`): use `renderHook` from `@testing-library/react` with `wrapper: <XProvider>{children}</XProvider>`, mocking `global.fetch` the same way as `core/api.core.ts` tests. Cover: the hook throwing when called outside its provider, the initial state, each exposed action's success path (state updates), and the shared error path (mocked `fetch` resolving with `ok: false`).
- **Utils** (`__tests__/utils/*.util.test.ts`): plain input/output tests, no mocking needed since these are pure functions.
- **Components/pages**: prefer testing through rendered output and user interaction (`@testing-library/react` + `@testing-library/user-event`) over shallow rendering or snapshot tests.
- Every new entity added following [[responsibility-layers]] should get: a reducer test and a context test (provider + hook), following the patterns above.
- Run `npm test` before considering a change done; `npm run test:coverage` when touching shared layers (`core/api.core.ts`, `utils/`) since those are used by every entity.
