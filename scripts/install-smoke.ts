#!/usr/bin/env tsx
/**
 * Clean-installation smoke for Enterprise Pilot Readiness (v0.1.0).
 * Fails non-zero when the checkout is not reproducibly runnable.
 */
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

const root = path.resolve(__dirname, "..");
const failures: string[] = [];

function ok(cond: boolean, msg: string) {
  if (!cond) failures.push(msg);
}

const pkg = JSON.parse(
  readFileSync(path.join(root, "package.json"), "utf8"),
) as { version: string; scripts: Record<string, string> };

ok(pkg.version === "0.1.0", `package version must be 0.1.0, got ${pkg.version}`);
ok(existsSync(path.join(root, "package-lock.json")), "package-lock.json missing");
ok(existsSync(path.join(root, "node_modules")), "node_modules missing — run npm ci");

const major = Number(process.versions.node.split(".")[0]);
ok(
  major === 20 || major === 22 || major === 24,
  `Node major must be 20, 22, or 24, got ${major}`,
);

ok(
  existsSync(path.join(root, "examples/sample-estate")),
  "examples/sample-estate missing",
);
ok(
  existsSync(path.join(root, "examples/pilot-estate")),
  "examples/pilot-estate missing",
);
ok(existsSync(path.join(root, "cli/pqc-migrate.ts")), "CLI entry missing");
ok(
  typeof pkg.scripts["install:smoke"] === "string",
  "install:smoke script missing",
);
ok(typeof pkg.scripts.pqc === "string", "pqc script missing");

const selftest = spawnSync("npm", ["run", "pqc", "--", "selftest"], {
  encoding: "utf8",
  cwd: root,
  env: process.env,
  shell: false,
});
ok(
  selftest.status === 0,
  `CLI selftest failed: ${selftest.stderr || selftest.stdout}`,
);

const result = {
  productVersion: pkg.version,
  node: process.versions.node,
  platform: process.platform,
  arch: process.arch,
  passed: failures.length === 0,
  failures,
};
console.log(JSON.stringify(result, null, 2));
if (failures.length) process.exit(1);
