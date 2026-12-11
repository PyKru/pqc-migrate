/**
 * CRI-DISCOVERY-RI-BINDING-01 — CLI `discovery ri` operator surface.
 */
import { describe, expect, it } from "vitest";
import { spawnSync } from "node:child_process";
import path from "node:path";

const REPO = path.resolve(".");
const LAB = path.resolve("examples/discovery-lab");
const TSX = path.join(REPO, "node_modules/.bin/tsx");
const CLI = path.join(REPO, "cli/pqc-migrate.ts");

function runDiscoveryRi(extraArgs: string[]): {
  status: number | null;
  stdout: string;
  stderr: string;
} {
  const proc = spawnSync(TSX, [CLI, "discovery", "ri", ...extraArgs], {
    cwd: REPO,
    encoding: "utf8",
    timeout: 90_000,
  });
  return {
    status: proc.status,
    stdout: String(proc.stdout ?? ""),
    stderr: String(proc.stderr ?? ""),
  };
}

describe("discovery ri CLI", () => {
  it("binds Discovery→RI with honesty flags (no risk feed by default)", () => {
    const proc = runDiscoveryRi([
      "--path",
      LAB,
      "--posture",
      "baseline",
      "--format",
      "json",
    ]);
    expect(proc.status, proc.stderr || proc.stdout).toBe(0);
    const payload = JSON.parse(proc.stdout) as {
      bindingId: string;
      mergesDualInventory: boolean;
      promotesToConfirmed: boolean;
      readinessClaim: null;
      continuousIngestionReady: boolean;
      organizationalConfirmed: boolean;
      riskFeedAuthorized: boolean;
      sourceTrustClass: string;
      correlatedAssetIds: string[];
      limitations: string[];
      assessmentWithRiFeed: unknown;
    };
    expect(payload.bindingId).toBe("CRI-DISCOVERY-RI-BINDING-01");
    expect(payload.mergesDualInventory).toBe(false);
    expect(payload.promotesToConfirmed).toBe(false);
    expect(payload.readinessClaim).toBeNull();
    expect(payload.continuousIngestionReady).toBe(false);
    expect(payload.organizationalConfirmed).toBe(false);
    expect(payload.riskFeedAuthorized).toBe(false);
    expect(payload.assessmentWithRiFeed).toBeNull();
    expect(payload.sourceTrustClass).toBe("QUARANTINED");
    expect(payload.correlatedAssetIds.length).toBeGreaterThan(0);
    expect(payload.limitations.join("\n")).toMatch(
      /Not CONTINUOUS_INGESTION_READY/i,
    );
  });

  it("attaches risk feed only with --authorize-ri-feed YES", () => {
    const proc = runDiscoveryRi([
      "--path",
      LAB,
      "--authorize-ri-feed",
      "YES",
      "--format",
      "json",
    ]);
    expect(proc.status, proc.stderr || proc.stdout).toBe(0);
    const payload = JSON.parse(proc.stdout) as {
      riskFeedAuthorized: boolean;
      assessmentWithRiFeed: { disclaimer?: string } | null;
    };
    expect(payload.riskFeedAuthorized).toBe(true);
    expect(payload.assessmentWithRiFeed).toBeTruthy();
    expect(payload.assessmentWithRiFeed!.disclaimer).toMatch(
      /do not declare production vulnerabilities/i,
    );
  });

  it("fail-closes on unknown --collectors", () => {
    const proc = runDiscoveryRi([
      "--path",
      LAB,
      "--collectors",
      "not-a-real-collector",
      "--format",
      "json",
    ]);
    expect(proc.status).toBe(2);
    expect(proc.stderr).toMatch(/Unknown --collectors/i);
    expect(proc.stdout.trim()).toBe("");
  });

  it("fail-closes on empty --collectors", () => {
    const proc = runDiscoveryRi([
      "--path",
      LAB,
      "--collectors",
      ",,,",
      "--format",
      "json",
    ]);
    expect(proc.status).toBe(2);
    expect(proc.stderr).toMatch(/Invalid --collectors: empty list/i);
    expect(proc.stdout.trim()).toBe("");
  });

  it("fail-closes on invalid --posture", () => {
    const proc = runDiscoveryRi([
      "--path",
      LAB,
      "--posture",
      "panic",
      "--format",
      "json",
    ]);
    expect(proc.status).toBe(2);
    expect(proc.stderr).toMatch(/Invalid --posture/i);
  });
});
