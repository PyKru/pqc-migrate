import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  CRI_PQM_LEAF_EXTRACT_ESTATE,
  CRI_TRANSFORM_PQM_LEAF_ESTATE_SLICE,
  assessEnterpriseEstate,
} from "../../../capabilities/pqc_migration";
import { assessEnterpriseEstate as FromMigration } from "../../../migration/estate/assess-enterprise";
import { assessEnterpriseEstate as FromLeaf } from "../../../capabilities/pqc_migration/estate";
import {
  CRI_TRANSFORM_PQM_LEAF_ESTATE_SLICE as fromScanner,
  scanBoundaries,
} from "../../../scripts/cri-module-boundaries";

describe(CRI_TRANSFORM_PQM_LEAF_ESTATE_SLICE, () => {
  it("records a reversible PQM estate leaf extract with compat re-export metadata", () => {
    expect(CRI_TRANSFORM_PQM_LEAF_ESTATE_SLICE).toBe(fromScanner);
    expect(CRI_PQM_LEAF_EXTRACT_ESTATE.moduleId).toBe("estate");
    expect(CRI_PQM_LEAF_EXTRACT_ESTATE.fromPath).toBe(
      "migration/estate/assess-enterprise.ts",
    );
    expect(CRI_PQM_LEAF_EXTRACT_ESTATE.toPath).toBe(
      "capabilities/pqc_migration/estate.ts",
    );
    expect(CRI_PQM_LEAF_EXTRACT_ESTATE.status).toBe("LEAF_EXTRACT");
    expect(CRI_PQM_LEAF_EXTRACT_ESTATE.movesPerformed).toBe(true);
    expect(CRI_PQM_LEAF_EXTRACT_ESTATE.compatibilityReExportAtOldPath).toBe(
      true,
    );
    expect(CRI_PQM_LEAF_EXTRACT_ESTATE.massMove).toBe(false);
    expect(CRI_PQM_LEAF_EXTRACT_ESTATE.reversible).toBe(true);
    expect(CRI_PQM_LEAF_EXTRACT_ESTATE.mergesDualInventory).toBe(false);
    expect(CRI_PQM_LEAF_EXTRACT_ESTATE.estateImpliesCutover).toBe(false);
    expect(
      CRI_PQM_LEAF_EXTRACT_ESTATE.estateAuthorizesProductionMigration,
    ).toBe(false);
    expect(CRI_PQM_LEAF_EXTRACT_ESTATE.inventsAcceptedRiskOwners).toBe(false);
  });

  it("hosts SoT under capabilities/pqc_migration and keeps migration path as thin re-export", () => {
    const leaf = path.join(
      process.cwd(),
      "capabilities/pqc_migration/estate.ts",
    );
    const oldPath = path.join(
      process.cwd(),
      "migration/estate/assess-enterprise.ts",
    );
    expect(fs.existsSync(leaf)).toBe(true);
    expect(fs.existsSync(oldPath)).toBe(true);
    const leafSrc = fs.readFileSync(leaf, "utf8");
    const oldSrc = fs.readFileSync(oldPath, "utf8");
    expect(leafSrc).toMatch(/export async function assessEnterpriseEstate/);
    expect(leafSrc).toMatch(/from ["']\.\/assessment["']/);
    expect(leafSrc).toMatch(/from ["']\.\/dependency-map["']/);
    expect(leafSrc).toMatch(
      /from ["']\.\.\/\.\.\/migration\/discovery["']/,
    );
    expect(leafSrc).toMatch(
      /from ["']\.\.\/\.\.\/engines\/risk\/maturity["']/,
    );
    expect(oldSrc).not.toMatch(/from ["']\.\.\/discovery["']/);
    expect(oldSrc).toMatch(
      /from ["']\.\.\/\.\.\/capabilities\/pqc_migration\/estate["']/,
    );
    expect(oldSrc).toMatch(/Compatibility re-export/);
  });

  it("preserves before/after behavior: same identity and estate honesty", () => {
    expect(assessEnterpriseEstate).toBe(FromMigration);
    expect(assessEnterpriseEstate).toBe(FromLeaf);
    expect(typeof assessEnterpriseEstate).toBe("function");
  });

  it("records migration→capabilities compat edges without unexpected violations", () => {
    const result = scanBoundaries();
    expect(result.phase0CrossPackageEdgeCount).toBe(352);
    // B77 tip was 568; later leaf extracts may raise the tip count.
    expect(result.crossPackageEdgeCount).toBeGreaterThanOrEqual(568);
    const migCap = result.edgeCounts.find(
      (e) => e.from === "migration" && e.to === "capabilities",
    );
    expect((migCap?.count ?? 0)).toBeGreaterThanOrEqual(28);
    expect(result.unexpectedViolations).toEqual([]);
    expect(result.unexpectedCycles).toEqual([]);
    expect(result.missingSot).toEqual([]);
  });
});
