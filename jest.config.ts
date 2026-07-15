import type { Config } from "jest";

const config: Config = {
  preset: "ts-jest",
  testEnvironment: "jsdom",
  setupFilesAfterEnv: ["<rootDir>/jest.setup.ts"],
  moduleNameMapper: {
    "^@components/(.*)$": "<rootDir>/src/components/$1",
    "^@schemas/(.*)$": "<rootDir>/src/schemas/$1",
    "^@shared/(.*)$": "<rootDir>/src/types/$1",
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
  coverageProvider: "v8",
};

export default config;
