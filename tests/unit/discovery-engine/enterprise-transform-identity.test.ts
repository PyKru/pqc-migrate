/**
 * CRI-ENTERPRISE-TRANSFORM-01 W6 — asset-identity / correlation honesty.
 */
import { describe, expect, it } from "vitest";
import {
  createModelAAssetRef,
  createModelBAssetRef,
  inventoryAssetIdsEqual,
  refuseCrossModelMerge,
  projectDiscoveryInventoryForPlanning,
  projectDiscoveryInventoryForRi,
} from "../../../shared/domain/assets";
import type { ModelBPlanningInput } from "../../../shared/domain/assets";
import type { ModelBRiInput } from "../../../shared/domain/assets";

describe("CRI-ENTERPRISE-TRANSFORM-01 identity hardening", () => {
  it("keeps Model A/B unequal for identical opaque ids and refuses merge", () => {
    const id = "same-opaque-id-aaaaaaaa";
    expect(
      inventoryAssetIdsEqual(createModelAAssetRef(id), createModelBAssetRef(id)),
    ).toBe(false);
    expect(() =>
      refuseCrossModelMerge(createModelAAssetRef(id), createModelBAssetRef(id)),
    ).toThrow(/ADR 0002/);
  });

  it("planning + RI projections preserve assetId correlation without merge", () => {
    const assetId = "corr-mlkem-512-bbbbbbbb";
    const planningInput: ModelBPlanningInput = {
      assetId,
      assetType: "public-key",
      algorithm: "ML-KEM-512",
      parameterSet: "ML-KEM-512",
      discoverySources: ["source-code"],
      observationKind: "source-code-pattern",
      quantumClassification: "pq-native",
      migrationPriority: 40,
      roles: ["key-encapsulation"],
      sourceLocation: "examples/discovery-lab/src/mlkem-512-edge.ts",
    };
    const riInput: ModelBRiInput = {
      assetId,
      algorithm: "ML-KEM-512",
      algorithmFamily: "ML-KEM",
      parameterSet: "ML-KEM-512",
      discoverySources: ["source-code"],
      observationKind: "source-code-pattern",
    };

    const plan = projectDiscoveryInventoryForPlanning([planningInput], {
      rootPath: "/lab",
      scannedAt: "2026-12-12T00:00:00.000Z",
    });
    const ri = projectDiscoveryInventoryForRi([riInput]);
    expect(plan.mergesDualInventory).toBe(false);
    expect(ri.mergesDualInventory).toBe(false);
    expect(plan.correlations.some((c) => c.modelBAssetId === assetId)).toBe(
      true,
    );
    expect(ri.assets.some((a) => a.assetId === assetId)).toBe(true);
    expect(
      plan.correlations[0]!.cbomBomRef.endsWith(`:${assetId}`) ||
        plan.correlations[0]!.cbomBomRef.includes(assetId),
    ).toBe(true);
  });
});
