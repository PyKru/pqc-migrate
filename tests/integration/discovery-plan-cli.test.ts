/**
 * CRI-DISCOVERY-PLAN-GOLDEN-PATH-01 — CLI `discovery plan` operator surface.
 */
import { describe, expect, it } from "vitest";
import { spawnSync } from "node:child_process";
import path from "node:path";

const REPO = path.resolve(".");
const LAB = path.resolve("examples/discovery-lab");

describe("discovery plan CLI", () => {
  it("runs Discovery→Assess→Plan spine with honesty flags", () => {
    const tsx = path.join(REPO, "node_modules/.bin/tsx");
    const proc = spawnSync(
      tsx,
      [
        path.join(REPO, "cli/pqc-migrate.ts"),
        "discovery",
        "plan",
        "--path",
        LAB,
        "--posture",
        "baseline",
        "--format",
        "json",
      ],
      {
        cwd: REPO,
        encoding: "utf8",
        timeout: 60_000,
      },
    );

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
    expect(payload.limitations.join(" ")).not.toMatch(
      /CONTINUOUS_INGESTION_READY(?!.*not)/i,
    );
    expect(payload.postureBanner).toMatch(/operator-selected/i);
  });
});
