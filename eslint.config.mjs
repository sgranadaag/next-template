import nextCoreWebVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

const eslintConfig = [
  ...nextCoreWebVitals,
  ...nextTypescript,
  {
    ignores: [".next/**", "out/**", "build/**", "next-env.d.ts"],
  },
  {
    // .claude/rules/naming-conventions.md and folder-structure.md: unused
    // bindings and relative imports crossing top-level src/ folders are
    // hard errors, not warnings, so the pre-commit hook actually blocks them.
    files: ["src/**/*.{ts,tsx}"],
    rules: {
      "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_" }],
    },
  },
  {
    // Relative-parent imports must go through a @alias instead — except
    // app/layout.tsx's global stylesheet import, which is conventionally
    // relative in Next.js and isn't part of the @alias system.
    files: ["src/**/*.{ts,tsx}"],
    ignores: ["src/app/layout.tsx"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["../*"],
              message: "Use a @alias import instead of a relative parent import — see .claude/rules/folder-structure.md.",
            },
          ],
        },
      ],
    },
  },
  {
    // .claude/rules/responsibility-layers.md: core/api.core.ts is the only
    // place allowed to call fetch directly.
    files: ["src/**/*.{ts,tsx}"],
    ignores: ["src/core/api.core.ts"],
    rules: {
      "no-restricted-globals": [
        "error",
        {
          name: "fetch",
          message:
            "Only src/core/api.core.ts may call fetch directly — go through request() instead (see .claude/rules/responsibility-layers.md).",
        },
      ],
    },
  },
];

export default eslintConfig;
