/**
 * SCALE-VALIDATION product slice — workload tiers + honesty gates.
 */
import { afterAll, describe, expect, it } from "vitest";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  SCALE_VALIDATION_AUTHORIZED_FORBIDDEN,
  SCALE_VALIDATION_NON_CLAIMS,
  SCALE_VALIDATION_PACK_DOCUMENTS,
  SCALE_VALIDATION_PRODUCT_STATUS,
  SCALE_WORKLOAD_TIERS,
  assertScaleValidationEvidenceConsistent,
  buildScaleValidationProductEvidence,
  runScaleValidation,
  scaleValidationProductDigest,
} from "../../../cri";

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const WORK = mkdtempSync(path.join(tmpdir(), "cri-ops-scale-work-"));

const OPERATOR = {
  role: "reconcile_operator" as const,
  actorId: "ops-scale-1",
};

afterAll(() => {
  if (existsSync(WORK)) rmSync(WORK, { recursive: true, force: true });
  const fixtures = path.join(REPO, ".cri-store", "scale-validation-fixtures");
  if (existsSync(fixtures)) rmSync(fixtures, { recursive: true, force: true });
});

describe("SCALE-VALIDATION product slice", () => {
  it("evidence JSON matches module exports and digest", () => {
    const onDisk = assertScaleValidationEvidenceConsistent(REPO);
    expect(onDisk.digest).toBe(scaleValidationProductDigest());
    expect(onDisk.productStatus).toBe(SCALE_VALIDATION_PRODUCT_STATUS);
    expect(onDisk.productionScaleClaim).toBeNull();
    expect(onDisk.trackState).toBe("IMPLEMENTATION_AUTHORIZED");
    expect(onDisk.distinctFromBench03).toBe(true);
    expect(onDisk.tiers).toEqual(SCALE_WORKLOAD_TIERS.map((t) => t.id));
  });

  it("pack documents exist and separate from BENCH-03", () => {
    for (const rel of SCALE_VALIDATION_PACK_DOCUMENTS) {
      expect(existsSync(path.join(REPO, rel)), rel).toBe(true);
      const body = readFileSync(path.join(REPO, rel), "utf8");
      if (rel.endsWith(".md")) {
        expect(body).toContain("NOT APPROVED");
      } else {
        expect(body).toMatch(/"selfApproved"\s*:\s*false/);
      }
      expect(body).not.toMatch(/\bis enterprise ready\b/i);
    }
    const readme = readFileSync(path.join(REPO, "docs/ops-scale/README.md"), "utf8");
    expect(readme).toMatch(/BENCH-03/);
    expect(readme).toMatch(/Distinct from BENCH-03/i);
    expect(buildScaleValidationProductEvidence().nonClaims).toEqual([
      ...SCALE_VALIDATION_NON_CLAIMS,
    ]);
    expect(SCALE_VALIDATION_NON_CLAIMS).toContain("not_production_scale_established");
    expect(SCALE_VALIDATION_AUTHORIZED_FORBIDDEN).toBe("SCALE_VALIDATION_AUTHORIZED");
  });

  it("execution tree docs/ops-scale is present; remains distinct when docs/bench-03 exists", () => {
    expect(existsSync(path.join(REPO, "docs/ops-scale"))).toBe(true);
    // BENCH-03-WL may now land docs/bench-03 on main; SCALE-VALIDATION stays a separate product.
    expect(existsSync(path.join(REPO, "docs/bench-03"))).toBe(true);
    expect(buildScaleValidationProductEvidence().distinctFromBench03).toBe(true);
  });

  it("T0-smoke PASS with productionScaleClaim null", () => {
    const report = runScaleValidation({
      auth: OPERATOR,
      repoRoot: REPO,
      workRoot: path.join(WORK, "t0"),
      tierIds: ["T0-smoke"],
      seed: "scale-t0",
    });
    expect(report.status).toBe(SCALE_VALIDATION_PRODUCT_STATUS);
    expect(report.productionScaleClaim).toBeNull();
    expect(report.distinctFromBench03).toBe(true);
    expect(report.tiers).toHaveLength(1);
    expect(report.tiers[0].tierId).toBe("T0-smoke");
    expect(report.tiers[0].outcome).toBe("PASS");
    expect(report.overallOutcome).toBe("PASS");
    expect(report.tiers[0].metrics?.reconcileStatus).toBe("COMPLETED");
    expect(report.nonClaims).toContain("not_production_scale_established");
  });

  it("T1-small completes without claiming production scale", () => {
    const report = runScaleValidation({
      auth: OPERATOR,
      repoRoot: REPO,
      workRoot: path.join(WORK, "t1"),
      tierIds: ["T1-small"],
      seed: "scale-t1",
    });
    expect(report.tiers[0].outcome).toBe("PASS");
    expect(report.productionScaleClaim).toBeNull();
    expect(report.tiers[0].metrics?.sourcesIngested).toBe(8);
  });

  it("fail closed for unauthenticated operator", () => {
    expect(() =>
      runScaleValidation({
        auth: { role: "unauthenticated", actorId: "x" },
        repoRoot: REPO,
        workRoot: path.join(WORK, "unauth"),
        tierIds: ["T0-smoke"],
      }),
    ).toThrow(/AUTHORIZATION_DENIED|reconcile_operator/);
  });
});
