import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  CRI_DISCOVERY_EXTRACTION,
  CRI_DISCOVERY_CAPABILITY_ID,
  CRI_TRANSFORM_DISCOVERY_EXTRACTION_SLICE,
  createModelBAssetRef,
  refuseCrossModelMerge,
  INVENTORY_MODEL_B,
  listCollectors,
  runDiscovery,
  familyOf,
  explainMigrationPriority,
} from "../../../capabilities/discovery";
import { listCollectors as fromDiscovery } from "../../../discovery/orchestrator";
import { createModelAAssetRef } from "../../../shared/domain/assets/inventory-identity";
import {
  CRI_TRANSFORM_DISCOVERY_EXTRACTION_SLICE as fromScanner,
  scanBoundaries,
} from "../../../scripts/cri-module-boundaries";

describe(CRI_TRANSFORM_DISCOVERY_EXTRACTION_SLICE, () => {
  it("establishes a non-empty capabilities/discovery boundary + façade", () => {
    expect(
      fs.existsSync(
        path.join(process.cwd(), "capabilities/discovery/boundary.ts"),
      ),
    ).toBe(true);
    expect(
      fs.existsSync(path.join(process.cwd(), "capabilities/discovery/index.ts")),
    ).toBe(true);
    expect(CRI_DISCOVERY_CAPABILITY_ID).toBe("CRI-Discovery");
    expect(CRI_DISCOVERY_EXTRACTION.ledgerTask).toBe("TX-P4-DISC");
    // B13 façade established without moves; B32+ reversible leaves set this true.
    expect(CRI_DISCOVERY_EXTRACTION.movesPerformed).toBe(true);
    expect(CRI_DISCOVERY_EXTRACTION.mergesDualInventory).toBe(false);
    expect(CRI_DISCOVERY_EXTRACTION.preservesModelBInventoryLabels).toBe(true);
    expect(CRI_TRANSFORM_DISCOVERY_EXTRACTION_SLICE).toBe(fromScanner);
  });

  it("re-exports orchestrator helpers with the same function identity as discovery SoT", () => {
    expect(listCollectors).toBe(fromDiscovery);
    expect(typeof runDiscovery).toBe("function");
    expect(listCollectors().length).toBeGreaterThan(0);
  });

  it("preserves Model B labels and refuses cross-model merge (ADR 0002)", () => {
    const modelB = createModelBAssetRef("asset-b-1");
    expect(modelB.model).toBe(INVENTORY_MODEL_B);
    // Model A comes from shared/migration — discovery façade stays Model-B home.
    const modelA = createModelAAssetRef("asset-a-1");
    expect(() => refuseCrossModelMerge(modelA, modelB)).toThrow(/ADR 0002/);
  });

  it("exposes classification + priority helpers without implying cutover", () => {
    expect(familyOf("ML-KEM-768")).toBeTruthy();
    expect(typeof explainMigrationPriority).toBe("function");
  });

  it("records capabilities→discovery façade edges without unexpected violations", () => {
    const result = scanBoundaries();
    expect(result.phase0CrossPackageEdgeCount).toBe(352);
    // B13 tip was 394; later slices may add more capability façade edges.
    expect(result.crossPackageEdgeCount).toBeGreaterThanOrEqual(394);
    const capDisc = result.edgeCounts.find(
      (e) => e.from === "capabilities" && e.to === "discovery",
    );
    expect(capDisc?.count).toBeGreaterThanOrEqual(1);
    expect(result.unexpectedViolations).toEqual([]);
    expect(result.unexpectedCycles).toEqual([]);
  });
});
