import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  CRI_PARAMETER_IDENTITY_SCHEMA_VERSION,
  createParameterIdentityBundle,
  hasParameterSetBinding,
} from "../../../shared/domain/cryptography/parameter-identity";
import {
  createParameterIdentityBundle as fromCriFacade,
  hasParameterSetBinding as hasBindingFromCri,
} from "../../../cri/parameter-identity";
import {
  CRI_TRANSFORM_PARAMETER_IDENTITY_SLICE,
  PHASE0_CROSS_PACKAGE_EDGE_COUNT,
  scanBoundaries,
} from "../../../scripts/cri-module-boundaries";

describe(CRI_TRANSFORM_PARAMETER_IDENTITY_SLICE, () => {
  it("seeds shared/domain/cryptography parameter-identity contracts", () => {
    const root = path.join(process.cwd(), "shared/domain/cryptography");
    expect(fs.existsSync(path.join(root, "parameter-identity.ts"))).toBe(true);
    expect(fs.existsSync(path.join(root, "index.ts"))).toBe(true);
  });

  it("keeps algorithm vs parameter-set identity distinct", () => {
    const algoOnly = createParameterIdentityBundle({
      algorithm: { id: "alg-ml-kem", algorithmFamilyId: "fam-kem" },
    });
    expect(algoOnly.schemaVersion).toBe(CRI_PARAMETER_IDENTITY_SCHEMA_VERSION);
    expect(hasParameterSetBinding(algoOnly)).toBe(false);

    const withParams = createParameterIdentityBundle({
      algorithm: { id: "alg-ml-kem" },
      parameterSet: {
        id: "ps-ml-kem-768",
        algorithmId: "alg-ml-kem",
        publishedName: "ML-KEM-768",
      },
    });
    expect(hasParameterSetBinding(withParams)).toBe(true);
    expect(withParams.parameterSet?.kind).toBe("parameter_set");

    expect(() => createParameterIdentityBundle({})).toThrow(/at least one/);
  });

  it("exposes the same helpers via cri façade (cri→shared)", () => {
    const bundle = fromCriFacade({
      parameterSet: { id: "ps-1", publishedName: "demo" },
    });
    expect(hasBindingFromCri(bundle)).toBe(true);
  });

  it("documents Phase-0 edge baseline vs tip live count (L-03)", () => {
    const result = scanBoundaries();
    expect(result.phase0CrossPackageEdgeCount).toBe(PHASE0_CROSS_PACKAGE_EDGE_COUNT);
    expect(PHASE0_CROSS_PACKAGE_EDGE_COUNT).toBe(352);
    // B02: core→shared (+1 → 353). B03: cri→shared (+2 import lines → 355).
    expect(result.crossPackageEdgeCount).toBeGreaterThanOrEqual(353);
    expect(result.crossPackageEdgeCount).toBe(355);
    const criShared = result.edgeCounts.find((e) => e.from === "cri" && e.to === "shared");
    expect(criShared?.count).toBe(2);
  });
});
