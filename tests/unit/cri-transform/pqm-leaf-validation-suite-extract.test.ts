import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  CRI_PQM_LEAF_EXTRACT_VALIDATION_SUITE,
  CRI_TRANSFORM_PQM_LEAF_VALIDATION_SUITE_SLICE,
  runValidationSuite,
} from "../../../capabilities/pqc_migration";
import { runValidationSuite as suiteFromMigration } from "../../../migration/validation/suite";
import { runValidationSuite as suiteFromLeaf } from "../../../capabilities/pqc_migration/validation-suite";
import {
  CRI_TRANSFORM_PQM_LEAF_VALIDATION_SUITE_SLICE as fromScanner,
  scanBoundaries,
} from "../../../scripts/cri-module-boundaries";

describe(CRI_TRANSFORM_PQM_LEAF_VALIDATION_SUITE_SLICE, () => {
  it("records a reversible PQM validation-suite leaf extract with compat re-export metadata", () => {
    expect(CRI_TRANSFORM_PQM_LEAF_VALIDATION_SUITE_SLICE).toBe(fromScanner);
    expect(CRI_PQM_LEAF_EXTRACT_VALIDATION_SUITE.moduleId).toBe(
      "validation-suite",
    );
    expect(CRI_PQM_LEAF_EXTRACT_VALIDATION_SUITE.fromPath).toBe(
      "migration/validation/suite.ts",
    );
    expect(CRI_PQM_LEAF_EXTRACT_VALIDATION_SUITE.toPath).toBe(
      "capabilities/pqc_migration/validation-suite.ts",
    );
    expect(CRI_PQM_LEAF_EXTRACT_VALIDATION_SUITE.status).toBe("LEAF_EXTRACT");
    expect(CRI_PQM_LEAF_EXTRACT_VALIDATION_SUITE.movesPerformed).toBe(true);
    expect(
      CRI_PQM_LEAF_EXTRACT_VALIDATION_SUITE.compatibilityReExportAtOldPath,
    ).toBe(true);
    expect(CRI_PQM_LEAF_EXTRACT_VALIDATION_SUITE.massMove).toBe(false);
    expect(CRI_PQM_LEAF_EXTRACT_VALIDATION_SUITE.reversible).toBe(true);
    expect(CRI_PQM_LEAF_EXTRACT_VALIDATION_SUITE.mergesDualInventory).toBe(
      false,
    );
    expect(CRI_PQM_LEAF_EXTRACT_VALIDATION_SUITE.suiteImpliesCutover).toBe(
      false,
    );
    expect(
      CRI_PQM_LEAF_EXTRACT_VALIDATION_SUITE.suiteAuthorizesProductionMigration,
    ).toBe(false);
  });

  it("hosts SoT under capabilities/pqc_migration and keeps migration path as thin re-export", () => {
    const leaf = path.join(
      process.cwd(),
      "capabilities/pqc_migration/validation-suite.ts",
    );
    const oldPath = path.join(process.cwd(), "migration/validation/suite.ts");
    expect(fs.existsSync(leaf)).toBe(true);
    expect(fs.existsSync(oldPath)).toBe(true);
    const leafSrc = fs.readFileSync(leaf, "utf8");
    const oldSrc = fs.readFileSync(oldPath, "utf8");
    expect(leafSrc).toMatch(/export async function runValidationSuite/);
    expect(leafSrc).toMatch(/from ["']\.\/validation["']/);
    expect(leafSrc).toMatch(
      /from ["']\.\.\/\.\.\/infrastructure\/certificates\/interop["']/,
    );
    expect(oldSrc).not.toMatch(/from ["']\.\.\/\.\.\/core\/crypto["']/);
    expect(oldSrc).toMatch(
      /from ["']\.\.\/\.\.\/capabilities\/pqc_migration\/validation-suite["']/,
    );
    expect(oldSrc).toMatch(/Compatibility re-export/);
  });

  it("preserves before/after behavior: same identity and suite honesty", async () => {
    expect(runValidationSuite).toBe(suiteFromMigration);
    expect(runValidationSuite).toBe(suiteFromLeaf);

    const report = await runValidationSuite({ phase: "hybrid-dual" });
    expect(report.passed).toBe(true);
    expect(report.checks.length).toBeGreaterThan(0);
  });

  it("records migration→capabilities compat edges without unexpected violations", () => {
    const result = scanBoundaries();
    expect(result.phase0CrossPackageEdgeCount).toBe(352);
    // B54 tip was 498; later leaf extracts may change the tip count.
    expect(result.crossPackageEdgeCount).toBeGreaterThanOrEqual(498);
    const migCap = result.edgeCounts.find(
      (e) => e.from === "migration" && e.to === "capabilities",
    );
    expect((migCap?.count ?? 0)).toBeGreaterThanOrEqual(12);
    expect(result.unexpectedViolations).toEqual([]);
    expect(result.unexpectedCycles).toEqual([]);
    expect(result.missingSot).toEqual([]);
  });
});
