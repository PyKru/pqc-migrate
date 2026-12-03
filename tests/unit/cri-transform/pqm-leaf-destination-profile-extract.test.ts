import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  CRI_PQM_LEAF_EXTRACT_DESTINATION_PROFILE,
  CRI_TRANSFORM_PQM_LEAF_DESTINATION_PROFILE_SLICE,
  PURE_PQ_CUTOVER_WAVES,
  PURE_PQ_DESTINATION,
  listClassicalDependencies,
  planningImpliesExecution,
  pqmFacadeAuthorizesProductionMigration,
  purePqEndStateSummary,
  recommendedBridgePhase,
} from "../../../capabilities/pqc_migration";
import {
  PURE_PQ_CUTOVER_WAVES as wavesFromMigration,
  PURE_PQ_DESTINATION as destFromMigration,
  listClassicalDependencies as listFromMigration,
  purePqEndStateSummary as summaryFromMigration,
  recommendedBridgePhase as bridgeFromMigration,
} from "../../../migration/planning/destination-profile";
import {
  PURE_PQ_CUTOVER_WAVES as wavesFromLeaf,
  PURE_PQ_DESTINATION as destFromLeaf,
  listClassicalDependencies as listFromLeaf,
  purePqEndStateSummary as summaryFromLeaf,
  recommendedBridgePhase as bridgeFromLeaf,
} from "../../../capabilities/pqc_migration/destination-profile";
import {
  CRI_TRANSFORM_PQM_LEAF_DESTINATION_PROFILE_SLICE as fromScanner,
  scanBoundaries,
} from "../../../scripts/cri-module-boundaries";

describe(CRI_TRANSFORM_PQM_LEAF_DESTINATION_PROFILE_SLICE, () => {
  it("records a reversible PQM destination-profile leaf extract with compat re-export metadata", () => {
    expect(CRI_TRANSFORM_PQM_LEAF_DESTINATION_PROFILE_SLICE).toBe(fromScanner);
    expect(CRI_PQM_LEAF_EXTRACT_DESTINATION_PROFILE.moduleId).toBe(
      "destination-profile",
    );
    expect(CRI_PQM_LEAF_EXTRACT_DESTINATION_PROFILE.fromPath).toBe(
      "migration/planning/destination-profile.ts",
    );
    expect(CRI_PQM_LEAF_EXTRACT_DESTINATION_PROFILE.toPath).toBe(
      "capabilities/pqc_migration/destination-profile.ts",
    );
    expect(CRI_PQM_LEAF_EXTRACT_DESTINATION_PROFILE.status).toBe(
      "LEAF_EXTRACT",
    );
    expect(CRI_PQM_LEAF_EXTRACT_DESTINATION_PROFILE.movesPerformed).toBe(true);
    expect(
      CRI_PQM_LEAF_EXTRACT_DESTINATION_PROFILE.compatibilityReExportAtOldPath,
    ).toBe(true);
    expect(CRI_PQM_LEAF_EXTRACT_DESTINATION_PROFILE.massMove).toBe(false);
    expect(CRI_PQM_LEAF_EXTRACT_DESTINATION_PROFILE.reversible).toBe(true);
    expect(CRI_PQM_LEAF_EXTRACT_DESTINATION_PROFILE.mergesDualInventory).toBe(
      false,
    );
    expect(CRI_PQM_LEAF_EXTRACT_DESTINATION_PROFILE.planningImpliesCutover).toBe(
      false,
    );
    expect(CRI_PQM_LEAF_EXTRACT_DESTINATION_PROFILE.autoReplaceCerts).toBe(
      false,
    );
  });

  it("hosts SoT under capabilities/pqc_migration and keeps migration path as thin re-export", () => {
    const leaf = path.join(
      process.cwd(),
      "capabilities/pqc_migration/destination-profile.ts",
    );
    const oldPath = path.join(
      process.cwd(),
      "migration/planning/destination-profile.ts",
    );
    expect(fs.existsSync(leaf)).toBe(true);
    expect(fs.existsSync(oldPath)).toBe(true);
    const leafSrc = fs.readFileSync(leaf, "utf8");
    const oldSrc = fs.readFileSync(oldPath, "utf8");
    expect(leafSrc).toMatch(/export const PURE_PQ_DESTINATION/);
    expect(leafSrc).toMatch(/export function listClassicalDependencies/);
    expect(leafSrc).toMatch(/transition-only/i);
    expect(leafSrc).toMatch(/never auto-replace/i);
    expect(oldSrc).not.toMatch(/export const PURE_PQ_DESTINATION/);
    expect(oldSrc).toMatch(
      /from ["']\.\.\/\.\.\/capabilities\/pqc_migration\/destination-profile["']/,
    );
    expect(oldSrc).toMatch(/Compatibility re-export/);
  });

  it("preserves before/after behavior: same identity and planning honesty", () => {
    expect(PURE_PQ_DESTINATION).toBe(destFromMigration);
    expect(PURE_PQ_DESTINATION).toBe(destFromLeaf);
    expect(PURE_PQ_CUTOVER_WAVES).toBe(wavesFromMigration);
    expect(PURE_PQ_CUTOVER_WAVES).toBe(wavesFromLeaf);
    expect(listClassicalDependencies).toBe(listFromMigration);
    expect(listClassicalDependencies).toBe(listFromLeaf);
    expect(recommendedBridgePhase).toBe(bridgeFromMigration);
    expect(recommendedBridgePhase).toBe(bridgeFromLeaf);
    expect(purePqEndStateSummary).toBe(summaryFromMigration);
    expect(purePqEndStateSummary).toBe(summaryFromLeaf);

    expect(PURE_PQ_DESTINATION.hybridRole).toBe("transition-only");
    expect(PURE_PQ_DESTINATION.kem).toBe("ML-KEM-768");
    expect(PURE_PQ_CUTOVER_WAVES.every((w) => w.autoReplaceCerts === false)).toBe(
      true,
    );
    expect(recommendedBridgePhase("emergency")).toBe("hybrid-dual");
    expect(purePqEndStateSummary()).toMatch(/ML-KEM-768/);
    expect(planningImpliesExecution()).toBe(false);
    expect(pqmFacadeAuthorizesProductionMigration()).toBe(false);
  });

  it("records migration→capabilities compat edges without unexpected violations", () => {
    const result = scanBoundaries();
    expect(result.phase0CrossPackageEdgeCount).toBe(352);
    // B44 tip: +3 vs B43 (migration→capabilities destination-profile compat + core type edges).
    expect(result.crossPackageEdgeCount).toBe(477);
    const migCap = result.edgeCounts.find(
      (e) => e.from === "migration" && e.to === "capabilities",
    );
    expect((migCap?.count ?? 0)).toBeGreaterThanOrEqual(2);
    expect(result.unexpectedViolations).toEqual([]);
    expect(result.unexpectedCycles).toEqual([]);
  });
});
