# Testing

Jest + React Testing Library, jsdom environment. Tests live in
`src/__tests__/`, mirroring the `src/` tree — never co-locate a test next to
its source file in this project.

- **Hooks** (`__tests__/hooks/*.hook.test.ts`): use `renderHook`/`act` from `@testing-library/react`. Test the hook's public return value (values, errors, handlers), not internal reducer state.
- **Services / `ApiCore`** (`__tests__/services/*.test.ts`): mock `global.fetch` with `jest.fn()`, assert the request (`method`, `URL`, `body`) and the response mapping, including the error → `ApiError(status, message)` path. Don't hit a real network in unit tests.
- **Utils** (`__tests__/utils/*.util.test.ts`): plain input/output tests, no mocking needed since these are pure functions.
- **Components/pages**: prefer testing through rendered output and user interaction (`@testing-library/react` + `@testing-library/user-event`) over shallow rendering or snapshot tests.
- Every new entity added following [[responsibility-layers]] should get: a service test (mocked fetch), and if it has custom logic beyond the standard CRUD wrapper, a hook test.
- Run `npm test` before considering a change done; `npm run test:coverage` when touching shared layers (`core/`, `hooks/useForm.hook.ts`, `components/ui/formBuilder/`) since those are used by every entity.