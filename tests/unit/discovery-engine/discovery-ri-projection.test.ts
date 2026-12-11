/**
 * CRI-DISCOVERY-RI-BINDING-01 — unit tests for Model B → RI projection.
 */
import { describe, expect, it } from "vitest";
import {
  assertDiscoveryRiProjectionHonesty,
  projectDiscoveryInventoryForRi,
  RI_CATALOG_IDS,
} from "../../../shared/domain/assets/discovery-ri-projection";

describe("discovery RI projection", () => {
  it("maps ML-KEM-512 with exact catalog ids and preserves assetId", () => {
    const result = projectDiscoveryInventoryForRi([
      {
        assetId: "asset-exact-512",
        algorithm: "ML-KEM-512",
        algorithmFamily: "ML-KEM",
        parameterSet: "ML-KEM-512",
        discoverySources: ["source-code"],
        observationKind: "UNKNOWN",
      },
    ]);
    assertDiscoveryRiProjectionHonesty(result);
    expect(result.assets).toHaveLength(1);
    expect(result.assets[0]).toMatchObject({
      assetId: "asset-exact-512",
      algorithmFamilyId: RI_CATALOG_IDS.afMlKem,
      parameterSetId: RI_CATALOG_IDS.ps512,
      publishedParameterName: "ML-KEM-512",
      problemFamilyId: RI_CATALOG_IDS.pfModuleLwe,
    });
    expect(result.mergesDualInventory).toBe(false);
    expect(result.promotesToConfirmed).toBe(false);
    expect(result.readinessClaim).toBeNull();
    expect(result.continuousIngestionReady).toBe(false);
  });

  it("keeps family-only ML-KEM without inventing a parameter set", () => {
    const result = projectDiscoveryInventoryForRi([
      {
        assetId: "asset-family",
        algorithm: "ML-KEM",
        algorithmFamily: "ML-KEM",
      },
    ]);
    expect(result.assets[0].algorithmFamilyId).toBe(RI_CATALOG_IDS.afMlKem);
    expect(result.assets[0].parameterSetId).toBeUndefined();
    expect(result.assets[0].publishedParameterName).toBeUndefined();
  });

  it("does not invent SRM algorithmFamilyId for RSA rows", () => {
    const result = projectDiscoveryInventoryForRi([
      {
        assetId: "asset-rsa",
        algorithm: "RSA-2048",
        algorithmFamily: "RSA",
        keySize: 2048,
      } as { assetId: string; algorithm: string; algorithmFamily: string },
    ]);
    expect(result.assets[0].algorithmFamilyId).toBeUndefined();
    expect(result.assets[0].parameterSetId).toBeUndefined();
    expect(result.assets[0].inventoryProvenance).toContain("model_b_discovery");
  });

  it("fails closed on ambiguous parameter hints", () => {
    const result = projectDiscoveryInventoryForRi([
      {
        assetId: "asset-ambig",
        algorithm: "ML-KEM-512",
        parameterSet: "ML-KEM-768",
      },
    ]);
    expect(result.assets).toHaveLength(0);
    expect(result.unresolved[0].reason).toBe("ambiguous_parameter_hints");
  });

  it("fails closed on missing assetId", () => {
    const result = projectDiscoveryInventoryForRi([
      { algorithm: "ML-KEM-512" },
    ]);
    expect(result.assets).toHaveLength(0);
    expect(result.unresolved[0].reason).toBe("missing_asset_id");
  });
});
