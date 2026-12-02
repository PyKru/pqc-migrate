import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  refuseTrustClassUpgrade,
  isTrustClassUpgrade,
  trustClassImpliesCertification,
  assertSourceKindAllowsTrustClass,
  compareTrustClass,
} from "../../../shared/domain/evidence/trust-class";
import { createEvidenceProvenance, createEvidenceReference } from "../../../shared/domain/evidence";
import {
  recordOperationEvidence,
  clearOperationEvidence,
  operationEvidenceAsSharedProvenance,
} from "../../../core/evidence/operation-evidence";
import { hybridCompositionForAlgorithm } from "../../../core/algorithm-registry/hybrid";
import { getAlgorithm } from "../../../core/algorithm-registry";
import {
  CRI_TRANSFORM_TRUST_CLASS_CONSUMER_SLICE,
  scanBoundaries,
} from "../../../scripts/cri-module-boundaries";

describe(CRI_TRANSFORM_TRUST_CLASS_CONSUMER_SLICE, () => {
  it("seeds shared trust-class helpers", () => {
    expect(
      fs.existsSync(
        path.join(process.cwd(), "shared/domain/evidence/trust-class.ts"),
      ),
    ).toBe(true);
    expect(isTrustClassUpgrade("locally_reproducible", "external_certified")).toBe(
      true,
    );
    expect(() =>
      refuseTrustClassUpgrade("locally_reproducible", "operator_attested"),
    ).toThrow(/upgrade/);
    expect(trustClassImpliesCertification("external_certified")).toBe(false);
    expect(compareTrustClass("operator_attested", "unknown")).toBeGreaterThan(0);
  });

  it("wires helpers into createEvidenceProvenance sourceKind checks", () => {
    const evidence = createEvidenceReference({
      id: "e1",
      kind: "fixture",
      digestHex: "a".repeat(64),
      trustClass: "external_certified",
    });
    expect(() =>
      createEvidenceProvenance({
        id: "p1",
        sourceKind: "local_fixture",
        evidence,
      }),
    ).toThrow(/external_attestation/);
    assertSourceKindAllowsTrustClass("external_attestation", "external_certified");
  });

  it("binds core operation evidence to shared provenance (capability consumer)", () => {
    clearOperationEvidence();
    const ev = recordOperationEvidence({
      result: "pass",
      validationStatus: "unit-ok",
      algorithm: "ML-KEM-768",
      detail: "lab round-trip",
    });
    const prov = operationEvidenceAsSharedProvenance(ev);
    expect(prov.evidence.trustClass).toBe("locally_reproducible");
    expect(prov.sourceKind).toBe("automated_harness");
    expect(prov.evidence.digest.hex).toHaveLength(64);
    clearOperationEvidence();
  });

  it("binds algorithm-registry hybrid ids to shared HybridCompositionRef", () => {
    expect(getAlgorithm("X25519+ML-KEM-768")).toBeDefined();
    const composition = hybridCompositionForAlgorithm("X25519+ML-KEM-768");
    expect(composition?.kind).toBe("hybrid");
    expect(composition?.components).toHaveLength(2);
    expect(hybridCompositionForAlgorithm("ML-KEM-768")).toBeUndefined();
  });

  it("records tip edge growth from core→shared consumer wiring", () => {
    const result = scanBoundaries();
    expect(result.phase0CrossPackageEdgeCount).toBe(352);
    // B11 tip was 378; later slices may add more cross-package edges.
    expect(result.crossPackageEdgeCount).toBeGreaterThanOrEqual(378);
    const coreShared = result.edgeCounts.find(
      (e) => e.from === "core" && e.to === "shared",
    );
    expect(coreShared?.count).toBeGreaterThanOrEqual(13);
  });
});
