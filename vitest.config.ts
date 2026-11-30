import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts", "tests/security/**/*.test.ts"],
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
      "@": path.resolve(__dirname, "./src"),
      "@core": path.resolve(__dirname, "./core"),
      "@migration": path.resolve(__dirname, "./migration"),
    },
  },
});
