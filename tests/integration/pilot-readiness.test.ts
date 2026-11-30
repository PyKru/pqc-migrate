import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { runPilotValidation } from "../../migration/pilot/validate";
import {
  clearAuditTrail,
  exportAuditBundle,
  loadAuditBundle,
  auditEvent,
  beginAuditCorrelation,
} from "../../core/audit/log";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";

const root = path.resolve(__dirname, "../..");

describe("v0.1.0 enterprise pilot readiness", () => {
  it("install smoke script passes", () => {
    const r = spawnSync("npx", ["tsx", "scripts/install-smoke.ts"], {
      cwd: root,
      encoding: "utf8",
      env: process.env,
    });
    expect(r.status, r.stderr || r.stdout).toBe(0);
    const json = JSON.parse(r.stdout) as {
      productVersion: string;
      passed: boolean;
    };
    expect(json.productVersion).toBe("0.1.0");
    expect(json.passed).toBe(true);
  });

  it("deployment manifests validate structurally", () => {
    const r = spawnSync("npx", ["tsx", "scripts/validate-deployment.ts"], {
      cwd: root,
      encoding: "utf8",
      env: process.env,
    });
    expect(r.status, r.stderr || r.stdout).toBe(0);
    expect(r.stdout).toContain('"passed": true');
    expect(existsSync(path.join(root, "deployment/kubernetes/pilot-overlay.yaml"))).toBe(
      true,
    );
    const dockerfile = readFileSync(
      path.join(root, "deployment/docker/Dockerfile"),
      "utf8",
    );
    expect(dockerfile).toContain("FROM node:24");
    expect(dockerfile).toContain("npm ci");
    expect(dockerfile).not.toContain("legacy-peer-deps");
  });

  it("operational audit export is traceable and secret-free", () => {
    clearAuditTrail();
    const cid = beginAuditCorrelation();
    auditEvent({
      action: "discover.complete",
      dryRun: true,
      authorized: false,
      detail: "unit",
      meta: { total: 1 },
    });
    const dir = mkdtempSync(path.join(tmpdir(), "pqc-audit-"));
    const exported = exportAuditBundle(dir);
    expect(exported.eventCount).toBeGreaterThan(0);
    const loaded = loadAuditBundle(dir);
    expect(loaded.manifest.digestSha256).toBe(exported.digestSha256);
    expect(loaded.events.every((e) => e.correlationId === cid)).toBe(true);
    expect(JSON.stringify(loaded.events)).not.toMatch(
      /BEGIN .*PRIVATE|secretKey/i,
    );
  });

  it("pilot validation passes against representative estate", async () => {
    const estate = path.join(root, "examples/pilot-estate");
    expect(existsSync(estate)).toBe(true);
    const result = await runPilotValidation(estate);
    expect(result.productVersion).toBe("0.1.0");
    expect(result.failures, JSON.stringify(result.failures)).toEqual([]);
    expect(result.passed).toBe(true);
    expect(result.discoveryTotal).toBeGreaterThanOrEqual(5);
    expect(result.checks.checkpointRestore).toBe(true);
    expect(result.checks.interruptedResume).toBe(true);
    expect(result.checks.backupIntegrity).toBe(true);
  });
});
