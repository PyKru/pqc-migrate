import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  CRI_INVENTORY_IDENTITY_SCHEMA_VERSION,
  CRI_PQM_LEAF_EXTRACT_INVENTORY_IDENTITY,
  CRI_TRANSFORM_PQM_LEAF_INVENTORY_IDENTITY_SLICE,
  INVENTORY_MODEL_A,
  createModelAAssetRef,
  refuseCrossModelMerge,
} from "../../../capabilities/pqc_migration";
import {
  CRI_INVENTORY_IDENTITY_SCHEMA_VERSION as schemaFromMigration,
  INVENTORY_MODEL_A as modelFromMigration,
  createModelAAssetRef as createFromMigration,
  refuseCrossModelMerge as refuseFromMigration,
} from "../../../migration/discovery/inventory-identity";
import {
  CRI_INVENTORY_IDENTITY_SCHEMA_VERSION as schemaFromLeaf,
  INVENTORY_MODEL_A as modelFromLeaf,
  createModelAAssetRef as createFromLeaf,
  refuseCrossModelMerge as refuseFromLeaf,
} from "../../../capabilities/pqc_migration/inventory-identity";
import { createModelBAssetRef } from "../../../shared/domain/assets/inventory-identity";
import {
  CRI_TRANSFORM_PQM_LEAF_INVENTORY_IDENTITY_SLICE as fromScanner,
  scanBoundaries,
} from "../../../scripts/cri-module-boundaries";

describe(CRI_TRANSFORM_PQM_LEAF_INVENTORY_IDENTITY_SLICE, () => {
  it("records a reversible PQM inventory-identity leaf extract with compat re-export metadata", () => {
    expect(CRI_TRANSFORM_PQM_LEAF_INVENTORY_IDENTITY_SLICE).toBe(fromScanner);
    expect(CRI_PQM_LEAF_EXTRACT_INVENTORY_IDENTITY.moduleId).toBe(
      "inventory-identity",
    );
    expect(CRI_PQM_LEAF_EXTRACT_INVENTORY_IDENTITY.fromPath).toBe(
      "migration/discovery/inventory-identity.ts",
    );
    expect(CRI_PQM_LEAF_EXTRACT_INVENTORY_IDENTITY.toPath).toBe(
      "capabilities/pqc_migration/inventory-identity.ts",
    );
    expect(CRI_PQM_LEAF_EXTRACT_INVENTORY_IDENTITY.status).toBe("LEAF_EXTRACT");
    expect(CRI_PQM_LEAF_EXTRACT_INVENTORY_IDENTITY.movesPerformed).toBe(true);
    expect(
      CRI_PQM_LEAF_EXTRACT_INVENTORY_IDENTITY.compatibilityReExportAtOldPath,
    ).toBe(true);
    expect(CRI_PQM_LEAF_EXTRACT_INVENTORY_IDENTITY.massMove).toBe(false);
    expect(CRI_PQM_LEAF_EXTRACT_INVENTORY_IDENTITY.reversible).toBe(true);
    expect(CRI_PQM_LEAF_EXTRACT_INVENTORY_IDENTITY.mergesDualInventory).toBe(
      false,
    );
    expect(
      CRI_PQM_LEAF_EXTRACT_INVENTORY_IDENTITY.preservesModelAInventoryLabels,
    ).toBe(true);
  });

  it("hosts SoT under capabilities/pqc_migration and keeps migration path as thin re-export", () => {
    const leaf = path.join(
      process.cwd(),
      "capabilities/pqc_migration/inventory-identity.ts",
    );
    const oldPath = path.join(
      process.cwd(),
      "migration/discovery/inventory-identity.ts",
    );
    expect(fs.existsSync(leaf)).toBe(true);
    expect(fs.existsSync(oldPath)).toBe(true);
    const leafSrc = fs.readFileSync(leaf, "utf8");
    const oldSrc = fs.readFileSync(oldPath, "utf8");
    expect(leafSrc).toMatch(/INVENTORY_MODEL_A/);
    expect(leafSrc).toMatch(/createModelAAssetRef/);
    expect(leafSrc).toMatch(/ADR 0002|no Model B merge/i);
    expect(leafSrc).toMatch(
      /from ["']\.\.\/\.\.\/shared\/domain\/assets\/inventory-identity["']/,
    );
    expect(oldSrc).not.toMatch(
      /from ["']\.\.\/\.\.\/shared\/domain\/assets\/inventory-identity["']/,
    );
    expect(oldSrc).toMatch(
      /from ["']\.\.\/\.\.\/capabilities\/pqc_migration\/inventory-identity["']/,
    );
    expect(oldSrc).toMatch(/Compatibility re-export/);
  });

  it("preserves before/after behavior: same identity and ADR 0002 honesty", () => {
    expect(CRI_INVENTORY_IDENTITY_SCHEMA_VERSION).toBe(schemaFromMigration);
    expect(CRI_INVENTORY_IDENTITY_SCHEMA_VERSION).toBe(schemaFromLeaf);
    expect(INVENTORY_MODEL_A).toBe(modelFromMigration);
    expect(INVENTORY_MODEL_A).toBe(modelFromLeaf);
    expect(createModelAAssetRef).toBe(createFromMigration);
    expect(createModelAAssetRef).toBe(createFromLeaf);
    expect(refuseCrossModelMerge).toBe(refuseFromMigration);
    expect(refuseCrossModelMerge).toBe(refuseFromLeaf);

    const modelA = createModelAAssetRef("estate-b48");
    expect(modelA.model).toBe("model_a_pqm_estate");
    const modelB = createModelBAssetRef("cbom-b48");
    expect(() => refuseCrossModelMerge(modelA, modelB)).toThrow(/ADR 0002/);
  });

  it("records migration→capabilities compat edges without unexpected violations", () => {
    const result = scanBoundaries();
    expect(result.phase0CrossPackageEdgeCount).toBe(352);
    // B48 tip was 487; later PQM leaf extracts may change the tip count.
    expect(result.crossPackageEdgeCount).toBeGreaterThanOrEqual(487);
    const migCap = result.edgeCounts.find(
      (e) => e.from === "migration" && e.to === "capabilities",
    );
    expect((migCap?.count ?? 0)).toBeGreaterThanOrEqual(6);
    expect(result.unexpectedViolations).toEqual([]);
    expect(result.unexpectedCycles).toEqual([]);
  });
});
