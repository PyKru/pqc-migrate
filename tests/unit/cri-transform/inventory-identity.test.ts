import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  CRI_INVENTORY_IDENTITY_SCHEMA_VERSION,
  INVENTORY_SOT_MODEL_A,
  INVENTORY_SOT_MODEL_B,
  createModelAAssetRef,
  createModelBAssetRef,
  inventoryAssetIdsEqual,
  refuseCrossModelMerge,
} from "../../../shared/domain/assets/inventory-identity";
import { createModelBAssetRef as fromDiscovery } from "../../../discovery/inventory-identity";
import { createModelAAssetRef as fromMigration } from "../../../migration/discovery/inventory-identity";
import {
  CRI_TRANSFORM_INVENTORY_IDENTITY_SLICE,
  scanBoundaries,
} from "../../../scripts/cri-module-boundaries";

describe(CRI_TRANSFORM_INVENTORY_IDENTITY_SLICE, () => {
  it("seeds shared/domain/assets inventory-identity + ADR 0002", () => {
    expect(
      fs.existsSync(
        path.join(process.cwd(), "shared/domain/assets/inventory-identity.ts"),
      ),
    ).toBe(true);
    expect(
      fs.existsSync(path.join(process.cwd(), "docs/adr/0002-dual-inventory-sot.md")),
    ).toBe(true);
  });

  it("labels Model A and Model B without asserting cross-model equality", () => {
    const a = createModelAAssetRef("dep-1");
    const b = createModelBAssetRef("dep-1");
    expect(a.schemaVersion).toBe(CRI_INVENTORY_IDENTITY_SCHEMA_VERSION);
    expect(a.sotPath).toBe(INVENTORY_SOT_MODEL_A);
    expect(b.sotPath).toBe(INVENTORY_SOT_MODEL_B);
    expect(a.crossModelEquivalence).toBe("not_asserted");
    expect(inventoryAssetIdsEqual(a, b)).toBe(false);
    expect(inventoryAssetIdsEqual(a, createModelAAssetRef("dep-1"))).toBe(true);
    expect(() => refuseCrossModelMerge(a, b)).toThrow(/ADR 0002/);
  });

  it("exposes façades from discovery (B) and migration (A)", () => {
    expect(fromDiscovery("asset-b").model).toBe("model_b_collector_cbom");
    expect(fromMigration("asset-a").model).toBe("model_a_pqm_estate");
  });

  it("keeps dual SoT type files unmerged", () => {
    expect(fs.existsSync("migration/discovery/types.ts")).toBe(true);
    expect(fs.existsSync("discovery/types.ts")).toBe(true);
    const result = scanBoundaries();
    // B04 tip was 361; later slices may add more →shared façades.
    expect(result.crossPackageEdgeCount).toBeGreaterThanOrEqual(361);
    const discShared = result.edgeCounts.find(
      (e) => e.from === "discovery" && e.to === "shared",
    );
    // B48+: Model A labels reach shared via PQM inventory-identity leaf
    // (migration→capabilities compat + capabilities→shared SoT), not a direct
    // migration→shared edge.
    const migCap = result.edgeCounts.find(
      (e) => e.from === "migration" && e.to === "capabilities",
    );
    const capShared = result.edgeCounts.find(
      (e) => e.from === "capabilities" && e.to === "shared",
    );
    expect(discShared?.count).toBeGreaterThanOrEqual(1);
    expect(migCap?.count).toBeGreaterThanOrEqual(1);
    expect(capShared?.count).toBeGreaterThanOrEqual(1);
  });
});
