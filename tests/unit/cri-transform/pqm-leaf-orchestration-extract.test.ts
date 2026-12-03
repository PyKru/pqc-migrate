import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  CRI_PQM_LEAF_EXTRACT_ORCHESTRATION,
  CRI_TRANSFORM_PQM_LEAF_ORCHESTRATION_SLICE,
  createOrchestratorJob,
  advanceOrchestrator,
  orchestratorStatusView,
} from "../../../capabilities/pqc_migration";
import {
  createOrchestratorJob as FromMigration,
  advanceOrchestrator as AdvanceFromMigration,
  resumeOrchestrator as ResumeFromMigration,
} from "../../../migration/orchestration/orchestrator";
import {
  createOrchestratorJob as FromLeaf,
  advanceOrchestrator as AdvanceFromLeaf,
  resumeOrchestrator as ResumeFromLeaf,
} from "../../../capabilities/pqc_migration/orchestration";
import {
  CRI_TRANSFORM_PQM_LEAF_ORCHESTRATION_SLICE as fromScanner,
  scanBoundaries,
} from "../../../scripts/cri-module-boundaries";

describe(CRI_TRANSFORM_PQM_LEAF_ORCHESTRATION_SLICE, () => {
  it("records a reversible PQM orchestration leaf extract with compat re-export metadata", () => {
    expect(CRI_TRANSFORM_PQM_LEAF_ORCHESTRATION_SLICE).toBe(fromScanner);
    expect(CRI_PQM_LEAF_EXTRACT_ORCHESTRATION.moduleId).toBe("orchestration");
    expect(CRI_PQM_LEAF_EXTRACT_ORCHESTRATION.fromPath).toBe(
      "migration/orchestration/orchestrator.ts",
    );
    expect(CRI_PQM_LEAF_EXTRACT_ORCHESTRATION.toPath).toBe(
      "capabilities/pqc_migration/orchestration.ts",
    );
    expect(CRI_PQM_LEAF_EXTRACT_ORCHESTRATION.status).toBe("LEAF_EXTRACT");
    expect(CRI_PQM_LEAF_EXTRACT_ORCHESTRATION.movesPerformed).toBe(true);
    expect(
      CRI_PQM_LEAF_EXTRACT_ORCHESTRATION.compatibilityReExportAtOldPath,
    ).toBe(true);
    expect(CRI_PQM_LEAF_EXTRACT_ORCHESTRATION.massMove).toBe(false);
    expect(CRI_PQM_LEAF_EXTRACT_ORCHESTRATION.reversible).toBe(true);
    expect(CRI_PQM_LEAF_EXTRACT_ORCHESTRATION.mergesDualInventory).toBe(false);
    expect(CRI_PQM_LEAF_EXTRACT_ORCHESTRATION.orchestrationImpliesCutover).toBe(
      false,
    );
    expect(
      CRI_PQM_LEAF_EXTRACT_ORCHESTRATION.orchestrationAuthorizesProductionMigration,
    ).toBe(false);
    expect(
      CRI_PQM_LEAF_EXTRACT_ORCHESTRATION.closesProductionOrchestrationGap,
    ).toBe(false);
  });

  it("hosts SoT under capabilities/pqc_migration and keeps migration path as thin re-export", () => {
    const leaf = path.join(
      process.cwd(),
      "capabilities/pqc_migration/orchestration.ts",
    );
    const oldPath = path.join(
      process.cwd(),
      "migration/orchestration/orchestrator.ts",
    );
    expect(fs.existsSync(leaf)).toBe(true);
    expect(fs.existsSync(oldPath)).toBe(true);
    const leafSrc = fs.readFileSync(leaf, "utf8");
    const oldSrc = fs.readFileSync(oldPath, "utf8");
    expect(leafSrc).toMatch(/export function createOrchestratorJob/);
    expect(leafSrc).toMatch(/from ["']\.\/rollback["']/);
    expect(leafSrc).toMatch(
      /from ["']\.\.\/\.\.\/core\/policy-engine["']/,
    );
    expect(oldSrc).not.toMatch(/from ["']\.\.\/rollback["']/);
    expect(oldSrc).toMatch(
      /from ["']\.\.\/\.\.\/capabilities\/pqc_migration\/orchestration["']/,
    );
    expect(oldSrc).toMatch(/Compatibility re-export/);
  });

  it("preserves before/after behavior: same identity and dry-run honesty", () => {
    expect(createOrchestratorJob).toBe(FromMigration);
    expect(createOrchestratorJob).toBe(FromLeaf);
    expect(advanceOrchestrator).toBe(AdvanceFromMigration);
    expect(advanceOrchestrator).toBe(AdvanceFromLeaf);
    expect(ResumeFromMigration).toBe(ResumeFromLeaf);
    // resume stays off façade; leaf/compat identity still holds
    expect(typeof ResumeFromLeaf).toBe("function");

    const job = createOrchestratorJob({ dryRun: true, canaryPercent: 5 });
    expect(job.dryRun).toBe(true);
    expect(job.authorized).toBe(false);
    advanceOrchestrator(job);
    const view = orchestratorStatusView(job);
    expect(view.dryRun).toBe(true);
    expect(view.checkpoints.length).toBeGreaterThan(0);
  });

  it("records migration→capabilities compat edges without unexpected violations", () => {
    const result = scanBoundaries();
    expect(result.phase0CrossPackageEdgeCount).toBe(352);
    // B76 tip: net 0 vs B75 (compat + core deps offset by local recovery/pilot retargets).
    expect(result.crossPackageEdgeCount).toBe(564);
    const migCap = result.edgeCounts.find(
      (e) => e.from === "migration" && e.to === "capabilities",
    );
    expect((migCap?.count ?? 0)).toBeGreaterThanOrEqual(26);
    expect(result.unexpectedViolations).toEqual([]);
    expect(result.unexpectedCycles).toEqual([]);
    expect(result.missingSot).toEqual([]);
  });
});
