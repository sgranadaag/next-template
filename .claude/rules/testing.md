# Testing

Jest + React Testing Library, jsdom environment. Tests live in
`src/__tests__/`, mirroring the `src/` tree — never co-locate a test next to
its source file in this project.

- **`core/api.core.ts` (`request`)** (`__tests__/core/api.core.test.ts`): mock `global.fetch` with `jest.fn()`. Assert the resolved URL (built from an `IApiConfig` + endpoint key), the method, and the body/query-param handling (`isQueryString` → merged into the URL, otherwise JSON-stringified into the body). Also cover the error → `ApiError(status, message)` path and the "endpoint key not registered" throw. Don't hit a real network.
- **State layer**: test through its public interface only — the same read/action surface the UI actually calls — mocking `global.fetch` the same way as the `core/api.core.ts` tests. Never reach into internal reducers/thunks/setters that aren't part of that public interface. [[state-layer]] documents the concrete test file(s) and pattern for this branch's implementation.
- **Utils** (`__tests__/utils/*.util.test.ts`): plain input/output tests, no mocking needed since these are pure functions.
- **Components/pages**: prefer testing through rendered output and user interaction (`@testing-library/react` + `@testing-library/user-event`) over shallow rendering or snapshot tests.
- Every new entity added following [[responsibility-layers]] should get the state-layer test coverage [[state-layer]] prescribes for this branch.
- Run `npm test` before considering a change done; `npm run test:coverage` when touching shared layers (`core/api.core.ts`, `utils/`) since those are used by every entity.
