/**
 * CRI-DISCOVERY-PLAN-GOLDEN-PATH-01 — CLI `discovery plan` operator surface.
 */
import { describe, expect, it } from "vitest";
import { spawnSync } from "node:child_process";
import path from "node:path";

const REPO = path.resolve(".");
const LAB = path.resolve("examples/discovery-lab");
const TSX = path.join(REPO, "node_modules/.bin/tsx");
const CLI = path.join(REPO, "cli/pqc-migrate.ts");

function runDiscoveryPlan(extraArgs: string[]): {
  status: number | null;
  stdout: string;
  stderr: string;
} {
  const proc = spawnSync(TSX, [CLI, "discovery", "plan", ...extraArgs], {
    cwd: REPO,
    encoding: "utf8",
    timeout: 60_000,
  });
  return {
    status: proc.status,
    stdout: String(proc.stdout ?? ""),
    stderr: String(proc.stderr ?? ""),
  };
}

describe("discovery plan CLI", () => {
  it("runs Discovery→Assess→Plan spine with honesty flags", () => {
    const proc = runDiscoveryPlan([
      "--path",
      LAB,
      "--posture",
      "baseline",
      "--format",
      "json",
    ]);

    expect(proc.status, proc.stderr || proc.stdout).toBe(0);
    const payload = JSON.parse(proc.stdout) as {
      goldenPathId: string;
      mergesDualInventory: boolean;
      planningImpliesExecution: boolean;
      correlatedAssetIds: string[];
      limitations: string[];
      postureBanner: string;
    };
    expect(payload.goldenPathId).toBe("CRI-DISCOVERY-PLAN-GOLDEN-PATH-01");
    expect(payload.mergesDualInventory).toBe(false);
    expect(payload.planningImpliesExecution).toBe(false);
    expect(payload.correlatedAssetIds.length).toBeGreaterThan(0);
    expect(payload.limitations.some((l) => /Planning ≠ execution/i.test(l))).toBe(
      true,
    );
    expect(payload.limitations.join("\n")).toMatch(
      /Not CONTINUOUS_INGESTION_READY/i,
    );
    expect(payload.limitations.some((l) => /^CONTINUOUS_INGESTION_READY$/i.test(l.trim()))).toBe(
      false,
    );
    expect(payload.postureBanner).toMatch(/operator-selected/i);
  });

  it("fail-closes on unknown --collectors (L-SILENT-COLLECTOR)", () => {
    const proc = runDiscoveryPlan([
      "--path",
      LAB,
      "--collectors",
      "not-a-real-collector",
      "--format",
      "json",
    ]);
    expect(proc.status).not.toBe(0);
    expect(proc.status).toBe(2);
    expect(proc.stderr).toMatch(/Unknown --collectors/i);
    expect(proc.stderr).toMatch(/not-a-real-collector/);
    expect(proc.stdout.trim()).toBe("");
  });

  it("fail-closes on empty --collectors list (L-SILENT-COLLECTOR)", () => {
    const proc = runDiscoveryPlan([
      "--path",
      LAB,
      "--collectors",
      ",,,",
      "--format",
      "json",
    ]);
    expect(proc.status).not.toBe(0);
    expect(proc.status).toBe(2);
    expect(proc.stderr).toMatch(/Invalid --collectors: empty list/i);
    expect(proc.stdout.trim()).toBe("");
  });

  it("fail-closes on invalid --posture (L-TEST-FAILCLOSED)", () => {
    const proc = runDiscoveryPlan([
      "--path",
      LAB,
      "--posture",
      "panic",
      "--format",
      "json",
    ]);
    expect(proc.status).toBe(2);
    expect(proc.stderr).toMatch(/Invalid --posture/i);
    expect(proc.stdout.trim()).toBe("");
  });

  it("fail-closes on missing discovery path (L-TEST-FAILCLOSED)", () => {
    const missing = path.join(LAB, "does-not-exist-cli-failclosed");
    const proc = runDiscoveryPlan([
      "--path",
      missing,
      "--posture",
      "baseline",
      "--format",
      "json",
    ]);
    expect(proc.status).not.toBe(0);
    expect(proc.status).toBe(3);
    expect(proc.stderr.length).toBeGreaterThan(0);
    expect(proc.stdout.trim()).toBe("");
  });
});
