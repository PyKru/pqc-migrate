import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  CRI_EVIDENCE_PROVENANCE_SCHEMA_VERSION,
  createEvidenceReference,
  createEvidenceProvenance,
  createLocalHarnessProvenance,
  provenanceImpliesCertification,
} from "../../../shared/domain/evidence";
import {
  createLocalHarnessProvenance as fromCore,
  provenanceImpliesCertification as fromCoreImplies,
} from "../../../core/evidence/provenance";
import {
  CRI_TRANSFORM_EVIDENCE_PROVENANCE_SLICE,
  scanBoundaries,
} from "../../../scripts/cri-module-boundaries";

const DIGEST = "b".repeat(64);

describe(CRI_TRANSFORM_EVIDENCE_PROVENANCE_SLICE, () => {
  it("seeds shared/domain/evidence/provenance.ts", () => {
    expect(
      fs.existsSync(
        path.join(process.cwd(), "shared/domain/evidence/provenance.ts"),
      ),
    ).toBe(true);
  });

  it("binds provenance to evidence refs without implying certification", () => {
    const evidence = createEvidenceReference({
      id: "ev-1",
      kind: "gate-log",
      digestHex: DIGEST,
      trustClass: "locally_reproducible",
    });
    const prov = createEvidenceProvenance({
      id: "prov-1",
      sourceKind: "automated_harness",
      evidence,
      producedBy: "vitest",
      method: "npm test",
    });
    expect(prov.schemaVersion).toBe(CRI_EVIDENCE_PROVENANCE_SCHEMA_VERSION);
    expect(provenanceImpliesCertification(prov)).toBe(false);

    const local = createLocalHarnessProvenance({
      id: "prov-2",
      evidenceId: "ev-2",
      digestHex: DIGEST,
      producedBy: "boundaries",
    });
    expect(local.sourceKind).toBe("automated_harness");
    expect(local.evidence.trustClass).toBe("locally_reproducible");

    expect(() =>
      createEvidenceProvenance({
        id: "bad",
        sourceKind: "local_fixture",
        evidence: createEvidenceReference({
          id: "ev-x",
          kind: "x",
          digestHex: DIGEST,
          trustClass: "external_certified",
        }),
      }),
    ).toThrow(/external_attestation/);
  });

  it("exposes the same helpers via core/evidence/provenance façade", () => {
    const p = fromCore({
      id: "prov-core",
      evidenceId: "ev-core",
      digestHex: DIGEST,
    });
    expect(fromCoreImplies(p)).toBe(false);
  });

  it("records tip edge growth from core→shared provenance façade", () => {
    const result = scanBoundaries();
    expect(result.phase0CrossPackageEdgeCount).toBe(352);
    // B05 tip was 365; later slices may add more →shared façades.
    expect(result.crossPackageEdgeCount).toBeGreaterThanOrEqual(365);
    const coreShared = result.edgeCounts.find(
      (e) => e.from === "core" && e.to === "shared",
    );
    expect(coreShared?.count).toBeGreaterThanOrEqual(2);
  });
});
