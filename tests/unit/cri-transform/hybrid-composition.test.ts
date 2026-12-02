import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  CRI_HYBRID_COMPOSITION_SCHEMA_VERSION,
  createHybridComponentRef,
  createHybridCompositionRef,
  inferHybridCompositionKind,
  hybridLabelingImpliesAssurance,
  hybridComponentsImplyIndependence,
  hybridCompositionImpliesProductionCutover,
} from "../../../shared/domain/cryptography/hybrid-composition";
import {
  createHybridCompositionRef as fromCri,
  hybridLabelingImpliesAssurance as implyFromCri,
} from "../../../cri/hybrid-composition";
import {
  CRI_TRANSFORM_HYBRID_COMPOSITION_SLICE,
  scanBoundaries,
} from "../../../scripts/cri-module-boundaries";

describe(CRI_TRANSFORM_HYBRID_COMPOSITION_SLICE, () => {
  it("seeds shared/domain/cryptography/hybrid-composition.ts", () => {
    expect(
      fs.existsSync(
        path.join(process.cwd(), "shared/domain/cryptography/hybrid-composition.ts"),
      ),
    ).toBe(true);
  });

  it("labels hybrid compositions without implying assurance or independence", () => {
    const classical = createHybridComponentRef({
      role: "CLASSICAL",
      label: "X25519",
      algorithmId: "X25519",
    });
    const pq = createHybridComponentRef({
      role: "POST_QUANTUM",
      label: "ML-KEM-768",
      algorithmId: "ML-KEM-768",
    });
    expect(classical.classicalRisk).toBe("quantum_vulnerable");
    expect(pq.classicalRisk).toBe("not_applicable");
    expect(inferHybridCompositionKind([classical, pq])).toBe("hybrid");

    const composition = createHybridCompositionRef({
      id: "X25519+ML-KEM-768",
      components: [classical, pq],
    });
    expect(composition.schemaVersion).toBe(CRI_HYBRID_COMPOSITION_SCHEMA_VERSION);
    expect(composition.kind).toBe("hybrid");
    expect(hybridLabelingImpliesAssurance(composition)).toBe(false);
    expect(hybridComponentsImplyIndependence(composition)).toBe(false);
    expect(hybridCompositionImpliesProductionCutover(composition)).toBe(false);
  });

  it("exposes the same helpers via cri façade", () => {
    const c = fromCri({
      id: "lab-hybrid",
      components: [
        createHybridComponentRef({ role: "CLASSICAL", label: "RSA-OAEP" }),
        createHybridComponentRef({ role: "POST_QUANTUM", label: "ML-KEM-768" }),
      ],
    });
    expect(c.kind).toBe("hybrid");
    expect(implyFromCri(c)).toBe(false);
  });

  it("records tip edge growth from cri→shared hybrid façade", () => {
    const result = scanBoundaries();
    expect(result.phase0CrossPackageEdgeCount).toBe(352);
    // B09 tip was 373; later slices may add more →shared façades.
    expect(result.crossPackageEdgeCount).toBeGreaterThanOrEqual(373);
    const criShared = result.edgeCounts.find(
      (e) => e.from === "cri" && e.to === "shared",
    );
    expect(criShared?.count).toBeGreaterThanOrEqual(2);
  });
});
