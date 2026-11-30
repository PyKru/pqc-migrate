import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const rootDir = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts", "tests/security/**/*.test.ts"],
    // Default stays 30s; SLH-DSA eval tests override locally (see phase3-pqc).
    testTimeout: 30_000,
    coverage: {
      provider: "v8",
      reporter: ["text", "lcov", "json-summary"],
      reportsDirectory: "./coverage",
      include: [
        "core/**/*.ts",
        "migration/**/*.ts",
        "engines/**/*.ts",
        "cli/**/*.ts",
        "infrastructure/**/*.ts",
      ],
      exclude: [
        "**/*.d.ts",
        "**/node_modules/**",
        "tests/**",
        "src/**",
        // Pure SPHINCS+/SLH-DSA loops become pathologically slow under V8 coverage.
        "core/crypto/slh-dsa-eval.ts",
      ],
      // Floor is intentionally modest: raise as pilot suites deepen coverage.
      thresholds: {
        lines: 35,
        functions: 35,
        branches: 25,
        statements: 35,
      },
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(rootDir, "./src"),
      "@core": path.resolve(rootDir, "./core"),
      "@migration": path.resolve(rootDir, "./migration"),
    },
  },
});
