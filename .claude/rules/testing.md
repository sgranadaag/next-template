# Testing

Jest + React Testing Library, jsdom environment. Tests live in
`src/__tests__/`, mirroring the `src/` tree — never co-locate a test next to
its source file in this project.

- **`core/api.core.ts` (`request`)** (`__tests__/core/api.core.test.ts`): mock `global.fetch` with `jest.fn()`. Assert the resolved URL (built from an `IApiConfig` + endpoint key), the method, and the body/query-param handling (`isQueryString` → merged into the URL, otherwise JSON-stringified into the body). Also cover the error → `ApiError(status, message)` path and the "endpoint key not registered" throw. Don't hit a real network.
- **`slices/<x>.slice.ts`**: call the default-exported reducer directly with plain action objects — no store needed. Cover: the initial state, each `extraReducers` `.addCase` (thunk `.fulfilled`), the generic `isPending`/`isFulfilled`/`isRejected` matcher behavior (loading/error toggling), and any local synchronous reducers.
- **`selectors/<x>.selector.ts`**: build a minimal fake `RootState` object and assert each plain selector reads the right field; assert memoized (`createSelector`) selectors against both a populated and an empty/null state.
- **`actions/<x>.action.ts`**: `jest.mock("@core/api.core")` and assert each thunk calls `request` with the expected config/method/endpoint-key/options, by invoking the thunk directly as `thunk()(dispatch, getState, undefined)` — no real store required.
- **Utils** (`__tests__/utils/*.util.test.ts`): plain input/output tests, no mocking needed since these are pure functions.
- **Components/pages**: prefer testing through rendered output and user interaction (`@testing-library/react` + `@testing-library/user-event`) over shallow rendering or snapshot tests.
- This template has no custom hooks layer (no `hooks/` folder) — don't add `renderHook`-based tests unless a future entity actually introduces a hook.
- Every new entity added following [[responsibility-layers]] should get: an actions test (mocked `request`), a slice test, and a selectors test.
- Run `npm test` before considering a change done; `npm run test:coverage` when touching shared layers (`core/api.core.ts`, `utils/`) since those are used by every entity.
