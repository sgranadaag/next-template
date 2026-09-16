#!/usr/bin/env node
// Mechanical checks from .claude/commands/standards-review.md that ESLint
// can't express: tsconfig.json <-> jest.config.ts alias sync, and
// declared-but-unused npm dependencies. Run via `npm run check:standards`
// (also wired into the pre-commit hook).

import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
let failed = false;

const fail = (message) => {
  console.error(`✖ ${message}`);
  failed = true;
};

const readFile = (relativePath) => fs.readFileSync(path.join(root, relativePath), "utf8");

// ---------------------------------------------------------------------------
// 1. tsconfig.json paths <-> jest.config.ts moduleNameMapper must match.
// ---------------------------------------------------------------------------
function checkAliasSync() {
  const tsconfig = JSON.parse(readFile("tsconfig.json"));
  const tsPaths = tsconfig.compilerOptions?.paths ?? {};
  const tsAliases = new Set(Object.keys(tsPaths).map((key) => key.replace(/\/\*$/, "")));

  const jestConfigSource = readFile("jest.config.ts");
  const mapperMatch = jestConfigSource.match(/moduleNameMapper:\s*{([\s\S]*?)}\s*,/);
  if (!mapperMatch) {
    fail("jest.config.ts: couldn't find a moduleNameMapper block to check against tsconfig.json paths.");
    return;
  }

  const jestAliases = new Set([...mapperMatch[1].matchAll(/["']\^(@[a-zA-Z]+)/g)].map((m) => m[1]));

  for (const alias of tsAliases) {
    if (!jestAliases.has(alias)) {
      fail(`tsconfig.json declares "${alias}" in compilerOptions.paths, but jest.config.ts's moduleNameMapper has no matching entry.`);
    }
  }

  for (const alias of jestAliases) {
    if (!tsAliases.has(alias)) {
      fail(`jest.config.ts's moduleNameMapper declares "${alias}", but tsconfig.json's compilerOptions.paths has no matching entry.`);
    }
  }

  // Every alias should also point at a folder/file that still exists.
  for (const [alias, targets] of Object.entries(tsPaths)) {
    const target = targets[0]?.replace(/\/\*$/, "").replace(/^\.\//, "");
    if (!target) continue;
    if (!fs.existsSync(path.join(root, target))) {
      fail(`tsconfig.json's "${alias}" points at "${target}", which doesn't exist — a leftover from a deleted layer?`);
    }
  }
}

// ---------------------------------------------------------------------------
// 2. Every declared dependency has at least one real usage.
// ---------------------------------------------------------------------------
const ALLOWLISTED_UNUSED = new Set([
  // Type-checking, build, and test tooling — never imported by name from src/.
  "typescript",
  "eslint",
  "eslint-config-next",
  "jest",
  "jest-environment-jsdom",
  "ts-jest",
  "ts-node",
  "next",
  "sass",
  "husky",
  "lint-staged",
  // Peer runtime dependency of Next.js/React — used internally to render
  // the tree, never imported directly by App Router application code.
  "react-dom",
  // Required by .claude/rules/testing.md's documented convention for
  // interaction tests, even on days when no test currently exercises it.
  "@testing-library/user-event",
  // Ambient-types-only packages: used implicitly by the compiler, not imported.
  "@types/node",
  "@types/react",
  "@types/react-dom",
  "@types/jest",
]);

function walkFiles(dir, exts, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "node_modules" || entry.name === ".next") continue;
      walkFiles(full, exts, out);
    } else if (exts.some((ext) => entry.name.endsWith(ext))) {
      out.push(full);
    }
  }
  return out;
}

function checkUnusedDependencies() {
  const pkg = JSON.parse(readFile("package.json"));
  const deps = { ...pkg.dependencies, ...pkg.devDependencies };

  const rootConfigFiles = [
    "next.config.ts",
    "eslint.config.mjs",
    "jest.config.ts",
    "jest.setup.ts",
    "tsconfig.json",
  ].filter((f) => fs.existsSync(path.join(root, f)));

  const sourceFiles = [
    ...walkFiles(path.join(root, "src"), [".ts", ".tsx"]),
    ...rootConfigFiles.map((f) => path.join(root, f)),
  ];

  const combined = sourceFiles.map((f) => fs.readFileSync(f, "utf8")).join("\n");

  for (const name of Object.keys(deps)) {
    if (ALLOWLISTED_UNUSED.has(name)) continue;

    const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const usagePattern = new RegExp(`["'\`]${escaped}(/[^"'\`]*)?["'\`]`);

    if (!usagePattern.test(combined)) {
      fail(`"${name}" is declared in package.json but has no import/require anywhere in src/ or root config files — dead dependency?`);
    }
  }
}

checkAliasSync();
checkUnusedDependencies();

if (failed) {
  console.error("\nstandards check failed — see .claude/rules/folder-structure.md and .claude/commands/standards-review.md.");
  process.exit(1);
} else {
  console.log("✓ alias sync and dependency usage checks passed.");
}
