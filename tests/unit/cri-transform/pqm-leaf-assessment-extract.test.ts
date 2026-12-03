import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  CRI_PQM_LEAF_EXTRACT_ASSESSMENT,
  CRI_TRANSFORM_PQM_LEAF_ASSESSMENT_SLICE,
  DEFAULT_WEIGHTS,
  RISK_POSTURES,
  assessDiscovery,
  categorizeRisk,
  parseRiskPosture,
  pqmFacadeAuthorizesProductionMigration,
} from "../../../capabilities/pqc_migration";
import {
  assessDiscovery as fromMigration,
  categorizeRisk as categorizeFromMigration,
  parseRiskPosture as parseFromMigration,
  DEFAULT_WEIGHTS as weightsFromMigration,
  RISK_POSTURES as posturesFromMigration,
} from "../../../migration/assessment";
import {
  assessDiscovery as fromLeaf,
  categorizeRisk as categorizeFromLeaf,
  parseRiskPosture as parseFromLeaf,
  DEFAULT_WEIGHTS as weightsFromLeaf,
  RISK_POSTURES as posturesFromLeaf,
} from "../../../capabilities/pqc_migration/assessment";
import {
  CRI_TRANSFORM_PQM_LEAF_ASSESSMENT_SLICE as fromScanner,
  scanBoundaries,
} from "../../../scripts/cri-module-boundaries";

describe(CRI_TRANSFORM_PQM_LEAF_ASSESSMENT_SLICE, () => {
  it("records a reversible PQM assessment leaf extract with compat re-export metadata", () => {
    expect(CRI_TRANSFORM_PQM_LEAF_ASSESSMENT_SLICE).toBe(fromScanner);
    expect(CRI_PQM_LEAF_EXTRACT_ASSESSMENT.moduleId).toBe("assessment");
    expect(CRI_PQM_LEAF_EXTRACT_ASSESSMENT.fromPath).toBe(
      "migration/assessment/index.ts",
    );
    expect(CRI_PQM_LEAF_EXTRACT_ASSESSMENT.toPath).toBe(
      "capabilities/pqc_migration/assessment.ts",
    );
    expect(CRI_PQM_LEAF_EXTRACT_ASSESSMENT.status).toBe("LEAF_EXTRACT");
    expect(CRI_PQM_LEAF_EXTRACT_ASSESSMENT.movesPerformed).toBe(true);
    expect(
      CRI_PQM_LEAF_EXTRACT_ASSESSMENT.compatibilityReExportAtOldPath,
    ).toBe(true);
    expect(CRI_PQM_LEAF_EXTRACT_ASSESSMENT.massMove).toBe(false);
    expect(CRI_PQM_LEAF_EXTRACT_ASSESSMENT.reversible).toBe(true);
    expect(CRI_PQM_LEAF_EXTRACT_ASSESSMENT.mergesDualInventory).toBe(false);
    expect(CRI_PQM_LEAF_EXTRACT_ASSESSMENT.assessmentImpliesCutover).toBe(
      false,
    );
  });

  it("hosts SoT under capabilities/pqc_migration and keeps migration path as thin re-export", () => {
    const leaf = path.join(
      process.cwd(),
      "capabilities/pqc_migration/assessment.ts",
    );
    const oldPath = path.join(process.cwd(), "migration/assessment/index.ts");
    expect(fs.existsSync(leaf)).toBe(true);
    expect(fs.existsSync(oldPath)).toBe(true);
    const leafSrc = fs.readFileSync(leaf, "utf8");
    const oldSrc = fs.readFileSync(oldPath, "utf8");
    expect(leafSrc).toMatch(/export (?:async )?function assessDiscovery/);
    expect(leafSrc).toMatch(/Assessment ≠ execution ≠ production cutover/i);
    expect(leafSrc).toMatch(/operator-selected/i);
    expect(oldSrc).not.toMatch(/export (?:async )?function assessDiscovery/);
    expect(oldSrc).toMatch(
      /from ["']\.\.\/\.\.\/capabilities\/pqc_migration\/assessment["']/,
    );
    expect(oldSrc).toMatch(/Compatibility re-export/);
  });

  it("preserves before/after behavior: same identity and assessment ≠ cutover honesty", () => {
    expect(assessDiscovery).toBe(fromMigration);
    expect(assessDiscovery).toBe(fromLeaf);
    expect(categorizeRisk).toBe(categorizeFromMigration);
    expect(categorizeRisk).toBe(categorizeFromLeaf);
    expect(parseRiskPosture).toBe(parseFromMigration);
    expect(parseRiskPosture).toBe(parseFromLeaf);
    expect(DEFAULT_WEIGHTS).toBe(weightsFromMigration);
    expect(DEFAULT_WEIGHTS).toBe(weightsFromLeaf);
    expect(RISK_POSTURES).toBe(posturesFromMigration);
    expect(RISK_POSTURES).toBe(posturesFromLeaf);

    expect(parseRiskPosture("baseline")).toBe("baseline");
    expect(parseRiskPosture("emergency")).toBe("emergency");
    expect(categorizeRisk(90)).toBe("critical");
    expect(categorizeRisk(10)).toBe("informational");
    expect(pqmFacadeAuthorizesProductionMigration()).toBe(false);
  });

  it("records migration→capabilities compat edges without unexpected violations", () => {
    const result = scanBoundaries();
    expect(result.phase0CrossPackageEdgeCount).toBe(352);
    // B43 tip was 474; later PQM leaf extracts may change the tip count.
    expect(result.crossPackageEdgeCount).toBeGreaterThanOrEqual(474);
    const migCap = result.edgeCounts.find(
      (e) => e.from === "migration" && e.to === "capabilities",
    );
    expect((migCap?.count ?? 0)).toBeGreaterThanOrEqual(1);
    expect(result.unexpectedViolations).toEqual([]);
    expect(result.unexpectedCycles).toEqual([]);
  });
});
