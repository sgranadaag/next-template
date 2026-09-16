import type { Config } from "jest";

const config: Config = {
  preset: "ts-jest",
  testEnvironment: "jsdom",
  setupFilesAfterEnv: ["<rootDir>/jest.setup.ts"],
  moduleNameMapper: {
    "^@app/(.*)$": "<rootDir>/src/app/$1",
    "^@common/(.*)$": "<rootDir>/src/common/$1",
    "^@schemas/(.*)$": "<rootDir>/src/schemas/$1",
    "^@adapters/(.*)$": "<rootDir>/src/adapters/$1",
    "^@shared/(.*)$": "<rootDir>/src/types/$1",
    "^@mocks/(.*)$": "<rootDir>/src/__tests__/mocks/$1",
    "^@utils/(.*)$": "<rootDir>/src/utils/$1",
    "^@constants/(.*)$": "<rootDir>/src/constants/$1",
    "^@config/(.*)$": "<rootDir>/src/config/$1",
    "^@core/(.*)$": "<rootDir>/src/core/$1",
    "^@errors/(.*)$": "<rootDir>/src/errors/$1",
    "^@store$": "<rootDir>/src/store.ts",
    "^@slices/(.*)$": "<rootDir>/src/slices/$1",
    "^@actions/(.*)$": "<rootDir>/src/actions/$1",
    "^@selectors/(.*)$": "<rootDir>/src/selectors/$1",
  },
  testMatch: ["**/__tests__/**/*.test.{ts,tsx}"],
  // .claude/worktrees/ holds scratch git worktrees Claude Code agents work
  // in — each can contain its own stale copy of src/__tests__/, which
  // jest would otherwise also collect and run.
  testPathIgnorePatterns: ["/node_modules/", "<rootDir>/.claude/worktrees/"],
  // .next/standalone/ ships its own copy of package.json, which otherwise
  // collides with the root one in Jest's haste module map.
  modulePathIgnorePatterns: ["<rootDir>/.next/"],
  coverageProvider: "v8",
};

export default config;
