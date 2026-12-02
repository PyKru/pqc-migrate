/**
 * BENCH-03 scale/reliability workload authorization + smoke harness lock.
 */
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  BENCH_03_AUTHORIZED,
  BENCH_03_EVIDENCE_PATH,
  BENCH_03_EXECUTION_TREE,
  BENCH_03_HOLDOUT,
  BENCH_03_NON_CLAIMS,
  BENCH_03_PACK_DOCUMENTS,
  BENCH_03_SCIENTIFIC_STATUS,
  BENCH_03_TRACK_STATE,
  BENCH_03_WORKLOAD_STATUS,
  assertBench03ExecutionTreePresent,
  assertBench03WorkloadEvidenceConsistent,
  assertBench04ExecutionTreeAbsent,
  assertRequestAApprovedInControls,
  bench03WorkloadDigest,
  buildBench03WorkloadEvidence,
} from "../../../bench/bench-03-workloads";

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");

function readRepo(rel: string): string {
  return readFileSync(path.join(REPO, rel), "utf8");
}

describe("BENCH-03 workloads authorization", () => {
  it("locks AUTHORIZED token, pending IR, holdout NOT_SEALED", () => {
    const evidence = buildBench03WorkloadEvidence();
    expect(evidence.workloadStatus).toBe(BENCH_03_WORKLOAD_STATUS);
    expect(evidence.trackState).toBe(BENCH_03_TRACK_STATE);
    expect(evidence.authorizedToken).toBe(BENCH_03_AUTHORIZED);
    expect(evidence.holdout).toBe(BENCH_03_HOLDOUT);
    expect(evidence.scientificValidation).toBe(BENCH_03_SCIENTIFIC_STATUS);
    expect(evidence.selfCheck).toBe("NOT_APPROVED");
    expect(evidence.bench04StillNotAuthorized).toBe(false);
    expect(evidence.nonClaims).toEqual([...BENCH_03_NON_CLAIMS]);
    expect(evidence.nonClaims).toContain("not_self_approved");
    expect(evidence.nonClaims).toContain("not_holdout_sealed");
    expect(evidence.nonClaims).toContain("not_scientific_accuracy_headline");
  });

  it("evidence JSON matches digest", () => {
    const onDisk = assertBench03WorkloadEvidenceConsistent(REPO);
    expect(onDisk.digest).toBe(
      bench03WorkloadDigest(buildBench03WorkloadEvidence(onDisk.productBaselinePin)),
    );
    expect(onDisk.evidencePath).toBe(BENCH_03_EVIDENCE_PATH);
  });

  it("execution tree present; Request A approved; BENCH-04 may coexist", () => {
    assertBench03ExecutionTreePresent(REPO);
    assertBench04ExecutionTreeAbsent(REPO);
    assertRequestAApprovedInControls(REPO);
    expect(existsSync(path.join(REPO, BENCH_03_EXECUTION_TREE))).toBe(true);
    expect(existsSync(path.join(REPO, "docs/bench-04"))).toBe(true);
  });

  it("pack documents exist and forbid sealed-holdout / enterprise claims", () => {
    for (const rel of BENCH_03_PACK_DOCUMENTS) {
      expect(existsSync(path.join(REPO, rel)), rel).toBe(true);
      const body = readRepo(rel);
      expect(body).not.toMatch(/\bholdout is sealed\b/i);
      expect(body).not.toMatch(/\bis enterprise ready\b/i);
      expect(body).not.toContain("PHASE_3_AUTHORIZED");
    }
    const ir = readRepo("docs/bench-03/independent-review.md");
    expect(ir).toContain("PASS_WITH_LIMITATIONS");
    expect(ir).toContain("NOT APPROVED");
    expect(ir).not.toMatch(/\|\s*Verdict\s*\|\s*\*\*PENDING\*\*/);
  });

  it("preserves ASSURANCE-BOUNDARY", () => {
    const boundary = readRepo("docs/evidence/external/ASSURANCE-BOUNDARY.md");
    expect(boundary).toMatch(/not third-party certification/i);
  });
});

describe("BENCH-03 smoke harness", () => {
  it("publishes smoke or measured T1 artifacts with honest limitations", () => {
    const metricsPath = path.join(REPO, "docs/bench-03/results/metrics.json");
    expect(existsSync(metricsPath)).toBe(true);
    const metrics = JSON.parse(readFileSync(metricsPath, "utf8")) as {
      holdout: string;
      scientificValidation: string;
      selfCheck: string;
      authorizedToken: string;
      tiers: Array<{ tier: string; status: string; assetsMeasured: number }>;
    };
    expect(metrics.holdout).toBe("NOT_SEALED");
    expect(metrics.scientificValidation).toBe(
      "BENCHMARK_REMEDIATION_REQUIRED",
    );
    expect(metrics.selfCheck).toBe("NOT_APPROVED");
    expect(metrics.authorizedToken).toBe(BENCH_03_AUTHORIZED);
    const t1 = metrics.tiers.find((t) => t.tier === "T1");
    expect(t1).toBeTruthy();
    expect(["MEASURED", "SMOKE"]).toContain(t1!.status);
    expect(t1!.assetsMeasured).toBeGreaterThan(0);

    const harness = readRepo("docs/bench-03/harness/run-scale-reliability.ts");
    expect(harness).toContain("BENCH_03_HOLDOUT");
    expect(harness).toContain("NOT_APPROVED");
    expect(harness).toMatch(/Does not seal holdout/i);
  });
});
