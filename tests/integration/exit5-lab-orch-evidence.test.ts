/**
 * CRI-EXIT5-LAB-ORCH-EVIDENCE-01 — integrated lab orch / recovery honesty.
 * CRI-EXIT5-LAB-ORCH-EVIDENCE-FLOOR-01 — maturity tip-floor shared assert wire.
 *
 * Raises Exit-5 evidence density (E5-1…E5-5); Exit 5 Not Met —
 * does not claim Exit 5 Met, does not close the production orchestration gap,
 * and does not imply fleet cutover.
 */
import { afterEach, describe, expect, it } from "vitest";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import {
  CRI_PQM_LEAF_EXTRACT_ORCHESTRATION,
} from "../../capabilities/pqc_migration/boundary";
import {
  advanceOrchestrator,
  createOrchestratorJob,
  rollbackOrchestrator,
} from "../../capabilities/pqc_migration";
/** Recovery interrupt drill stays on the leaf path (off PQM façade by design). */
import { recoverInterruptedOrchestrator } from "../../capabilities/pqc_migration/recovery";
import {
  assertExit5LabOrchEvidenceHonestyFloor,
  claimsFleetCutoverOrExit5MetInvent,
  verifyMaturityExitClaims,
} from "../../core/security-assessment/maturity-exit-claims";

describe("CRI-EXIT5-LAB-ORCH-EVIDENCE-01 lab orch honesty (non-Met)", () => {
  it("maturity tip floor locks scenario+docs + leaf floors + stage≠cutover", () => {
    expect(assertExit5LabOrchEvidenceHonestyFloor()).toBe(true);
  });

  const priorCheckpointDir = process.env.PQC_CHECKPOINT_DIR;
  let checkpointRoot: string | undefined;

  afterEach(() => {
    if (priorCheckpointDir === undefined) {
      delete process.env.PQC_CHECKPOINT_DIR;
    } else {
      process.env.PQC_CHECKPOINT_DIR = priorCheckpointDir;
    }
    if (checkpointRoot) {
      rmSync(checkpointRoot, { recursive: true, force: true });
      checkpointRoot = undefined;
    }
  });

  it("asserts cutover/gap honesty before any stage advance", () => {
    expect(
      CRI_PQM_LEAF_EXTRACT_ORCHESTRATION.closesProductionOrchestrationGap,
    ).toBe(false);
    expect(
      CRI_PQM_LEAF_EXTRACT_ORCHESTRATION.orchestrationImpliesCutover,
    ).toBe(false);
    expect(
      CRI_PQM_LEAF_EXTRACT_ORCHESTRATION.orchestrationAuthorizesProductionMigration,
    ).toBe(false);
  });

  it("refuses unauthorized non-dry-run orchestrator start", () => {
    expect(() =>
      createOrchestratorJob({ dryRun: false, authorize: false }),
    ).toThrow(/Authorization required/);
  });

  it("dry-runs stages to completed then rolls back without Met seal", () => {
    let job = createOrchestratorJob({ dryRun: true, canaryPercent: 5 });
    expect(job.dryRun).toBe(true);
    expect(job.authorized).toBe(false);

    for (let i = 0; i < 20 && job.status === "active"; i++) {
      job = advanceOrchestrator(job);
    }
    expect(job.status).toBe("completed");
    expect(job.checkpoints.some((c) => c.stage === "canary")).toBe(true);
    expect(
      job.checkpoints.every((c) =>
        c.detail.toLowerCase().includes("dry-run") || c.status === "passed",
      ),
    ).toBe(true);

    const rolled = rollbackOrchestrator(job);
    expect(rolled.status).toBe("rolled-back");
    expect(
      rolled.checkpoints.some((c) => c.status === "rolled-back"),
    ).toBe(true);

    // Stage names do not claim Exit 5 Met or fleet cutover.
    expect(claimsFleetCutoverOrExit5MetInvent("Exit 5 Met")).toBe(true);
    expect(
      claimsFleetCutoverOrExit5MetInvent(
        "production orchestration gap closed",
      ),
    ).toBe(true);
    expect(
      claimsFleetCutoverOrExit5MetInvent(
        "lab dry-run orchestrator — Exit 5 Not Met; gap open",
      ),
    ).toBe(false);
  });

  it("recovers interrupted dry-run job from checkpoint dir", () => {
    checkpointRoot = mkdtempSync(
      path.join(tmpdir(), "cri-exit5-lab-orch-"),
    );
    process.env.PQC_CHECKPOINT_DIR = checkpointRoot;

    let job = createOrchestratorJob({ dryRun: true, canaryPercent: 5 });
    job = advanceOrchestrator(job);
    expect(job.checkpoints.length).toBeGreaterThan(0);
    expect(job.status).toBe("active");

    const recovered = recoverInterruptedOrchestrator(job);
    expect(recovered.resumed).toBe(true);
    expect(recovered.after.dryRun).toBe(true);
    expect(recovered.after.checkpoints.length).toBeGreaterThan(
      recovered.before.checkpoints.length,
    );
    expect(
      CRI_PQM_LEAF_EXTRACT_ORCHESTRATION.closesProductionOrchestrationGap,
    ).toBe(false);
  });

  it("claim verifier still hard-falses Exit 5/6 Met after lab evidence", async () => {
    const report = await verifyMaturityExitClaims(process.cwd());
    expect(report.claimsExit5Met).toBe(false);
    expect(report.claimsExit6Met).toBe(false);
    expect(report.claimsAllSixExitsMet).toBe(false);
    expect(report.summary.fail).toBe(0);
    expect(
      report.checks.find((c) => c.id === "exit5-orch-gap-open")?.status,
    ).toBe("pass");
    expect(
      report.checks.find((c) => c.id === "exit5-auto-replace-forbidden")
        ?.status,
    ).toBe("pass");
    expect(
      report.checks.find((c) => c.id === "exit5-lab-orch-scenario-present")
        ?.status,
    ).toBe("pass");
    expect(
      report.checks.find((c) => c.id === "exit6-softhsm-ne-hardware")?.status,
    ).toBe("pass");
  });
});
