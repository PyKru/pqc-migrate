import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  CRI_RI_EXTRACTION,
  CRI_RI_CAPABILITY_ID,
  CRI_TRANSFORM_RI_EXTRACTION_SLICE,
  evaluateApplicability,
  assertNoSilentFamilyApplicable,
  createParameterSetRef,
  createHybridCompositionRef,
  createHybridComponentRef,
  hybridLabelingImpliesAssurance,
  ingestResearchSource,
} from "../../../capabilities/ri";
import { evaluateApplicability as fromCri } from "../../../cri/applicability";
import { ingestResearchSource as ingestFromCri } from "../../../cri/ingest";
import {
  CRI_TRANSFORM_RI_EXTRACTION_SLICE as fromScanner,
  scanBoundaries,
} from "../../../scripts/cri-module-boundaries";

describe(CRI_TRANSFORM_RI_EXTRACTION_SLICE, () => {
  it("establishes a non-empty capabilities/ri boundary + façade", () => {
    expect(
      fs.existsSync(path.join(process.cwd(), "capabilities/ri/boundary.ts")),
    ).toBe(true);
    expect(
      fs.existsSync(path.join(process.cwd(), "capabilities/ri/index.ts")),
    ).toBe(true);
    expect(CRI_RI_CAPABILITY_ID).toBe("CRI-RI");
    expect(CRI_RI_EXTRACTION.ledgerTask).toBe("TX-P3-RI");
    // B18 performed the first reversible leaf extract (`errors`).
    expect(CRI_RI_EXTRACTION.movesPerformed).toBe(true);
    expect(CRI_RI_EXTRACTION.expandsCri0102AssuranceClaims).toBe(false);
    expect(CRI_RI_EXTRACTION.preservesQuarantineApplicabilityProvenance).toBe(
      true,
    );
    expect(CRI_TRANSFORM_RI_EXTRACTION_SLICE).toBe(fromScanner);
  });

  it("re-exports applicability with the same function identity as cri SoT", () => {
    expect(evaluateApplicability).toBe(fromCri);
    expect(typeof assertNoSilentFamilyApplicable).toBe("function");
  });

  it("preserves shared identity + hybrid labeling≠assurance via façade", () => {
    const ps = createParameterSetRef({ id: "ML-KEM-768" });
    expect(ps.kind).toBe("parameter_set");
    const hybrid = createHybridCompositionRef({
      id: "facade-hybrid",
      components: [
        createHybridComponentRef({ role: "CLASSICAL", label: "X25519" }),
        createHybridComponentRef({ role: "POST_QUANTUM", label: "ML-KEM-768" }),
      ],
    });
    expect(hybrid.kind).toBe("hybrid");
    expect(hybridLabelingImpliesAssurance(hybrid)).toBe(false);
  });

  it("preserves quarantine ingest SoT through the façade (same fn; QUARANTINED default intact)", () => {
    expect(ingestResearchSource).toBe(ingestFromCri);
    const ingestSrc = fs.readFileSync(
      path.join(process.cwd(), "cri/ingest.ts"),
      "utf8",
    );
    expect(ingestSrc).toMatch(/trustClass:\s*"QUARANTINED"/);
    expect(ingestSrc).toMatch(/provenance:\s*\{/);
  });

  it("records capabilities→cri façade edges without unexpected violations", () => {
    const result = scanBoundaries();
    expect(result.phase0CrossPackageEdgeCount).toBe(352);
    // B12 tip was 387; later slices may add more capability façade edges.
    expect(result.crossPackageEdgeCount).toBeGreaterThanOrEqual(387);
    const capCri = result.edgeCounts.find(
      (e) => e.from === "capabilities" && e.to === "cri",
    );
    expect(capCri?.count).toBeGreaterThanOrEqual(1);
    expect(result.unexpectedViolations).toEqual([]);
    expect(result.unexpectedCycles).toEqual([]);
  });
});
