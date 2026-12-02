import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  CRI_PQM_EXTRACTION,
  CRI_PQM_CAPABILITY_ID,
  CRI_TRANSFORM_PQM_EXTRACTION_SLICE,
  planningImpliesExecution,
  executionImpliesCutover,
  pqmFacadeAuthorizesProductionMigration,
  createModelAAssetRef,
  refuseCrossModelMerge,
  planFromAssessment,
  parseRiskPosture,
  assessDiscovery,
  rollbackGuidance,
} from "../../../capabilities/pqc_migration";
import { planFromAssessment as fromMigration } from "../../../migration/planning";
import { createModelBAssetRef } from "../../../shared/domain/assets/inventory-identity";
import {
  CRI_TRANSFORM_PQM_EXTRACTION_SLICE as fromScanner,
  scanBoundaries,
} from "../../../scripts/cri-module-boundaries";

describe(CRI_TRANSFORM_PQM_EXTRACTION_SLICE, () => {
  it("establishes a non-empty capabilities/pqc_migration boundary + façade", () => {
    expect(
      fs.existsSync(
        path.join(process.cwd(), "capabilities/pqc_migration/boundary.ts"),
      ),
    ).toBe(true);
    expect(
      fs.existsSync(
        path.join(process.cwd(), "capabilities/pqc_migration/index.ts"),
      ),
    ).toBe(true);
    expect(CRI_PQM_CAPABILITY_ID).toBe("CRI-PQM");
    expect(CRI_PQM_EXTRACTION.ledgerTask).toBe("TX-P5-PQM");
    expect(CRI_PQM_EXTRACTION.movesPerformed).toBe(false);
    expect(CRI_PQM_EXTRACTION.authorizesProductionMigration).toBe(false);
    expect(CRI_TRANSFORM_PQM_EXTRACTION_SLICE).toBe(fromScanner);
  });

  it("enforces planning ≠ execution ≠ cutover and no prod migrate auth", () => {
    expect(planningImpliesExecution()).toBe(false);
    expect(executionImpliesCutover()).toBe(false);
    expect(pqmFacadeAuthorizesProductionMigration()).toBe(false);
    expect(CRI_PQM_EXTRACTION.planningImpliesExecution).toBe(false);
    expect(CRI_PQM_EXTRACTION.executionImpliesCutover).toBe(false);
  });

  it("re-exports planning with the same function identity; omits execution APIs", () => {
    expect(planFromAssessment).toBe(fromMigration);
    const facadeSrc = fs.readFileSync(
      path.join(process.cwd(), "capabilities/pqc_migration/index.ts"),
      "utf8",
    );
    expect(facadeSrc).not.toMatch(/from ["'].*migration\/execution/);
    expect(facadeSrc).not.toMatch(/migrateLegacyBlob/);
    expect(typeof assessDiscovery).toBe("function");
    expect(parseRiskPosture("baseline")).toBe("baseline");
    expect(typeof rollbackGuidance).toBe("function");
  });

  it("preserves Model A labels and refuses cross-model merge", () => {
    const modelA = createModelAAssetRef("estate-1");
    expect(modelA.model).toBe("model_a_pqm_estate");
    const modelB = createModelBAssetRef("cbom-1");
    expect(() => refuseCrossModelMerge(modelA, modelB)).toThrow(/ADR 0002/);
  });

  it("records capabilities→migration façade edges without unexpected violations", () => {
    const result = scanBoundaries();
    expect(result.phase0CrossPackageEdgeCount).toBe(352);
    // B14 tip was 402; later slices may add more capability façade edges.
    expect(result.crossPackageEdgeCount).toBeGreaterThanOrEqual(402);
    const capMig = result.edgeCounts.find(
      (e) => e.from === "capabilities" && e.to === "migration",
    );
    expect(capMig?.count).toBeGreaterThanOrEqual(1);
    expect(result.unexpectedViolations).toEqual([]);
    expect(result.unexpectedCycles).toEqual([]);
  });
});
