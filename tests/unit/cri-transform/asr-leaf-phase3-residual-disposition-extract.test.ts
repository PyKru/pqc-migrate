import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  CRI_ASSURANCE_LEAF_EXTRACT_PHASE3_RESIDUAL_DISPOSITION,
  CRI_TRANSFORM_ASSURANCE_LEAF_PHASE3_RESIDUAL_DISPOSITION_SLICE,
  PHASE3_RESIDUAL_DISPOSITION_HONESTY_STATUS,
  PHASE3_IMPLEMENTATION_STATE,
  buildPhase3ResidualDispositionEvidence,
  phase3ResidualDispositionDigest,
} from "../../../capabilities/assurance";
import {
  PHASE3_RESIDUAL_DISPOSITION_HONESTY_STATUS as FromCvr,
  buildPhase3ResidualDispositionEvidence as BuildFromCvr,
  phase3ResidualDispositionDigest as DigestFromCvr,
} from "../../../cvr/phase-3-residual-disposition";
import {
  PHASE3_RESIDUAL_DISPOSITION_HONESTY_STATUS as FromLeaf,
  buildPhase3ResidualDispositionEvidence as BuildFromLeaf,
  phase3ResidualDispositionDigest as DigestFromLeaf,
} from "../../../capabilities/assurance/phase-3-residual-disposition";
import {
  CRI_TRANSFORM_ASSURANCE_LEAF_PHASE3_RESIDUAL_DISPOSITION_SLICE as fromScanner,
  scanBoundaries,
} from "../../../scripts/cri-module-boundaries";

describe(CRI_TRANSFORM_ASSURANCE_LEAF_PHASE3_RESIDUAL_DISPOSITION_SLICE, () => {
  it("records a reversible Assurance phase-3-residual-disposition leaf extract with compat re-export metadata", () => {
    expect(
      CRI_TRANSFORM_ASSURANCE_LEAF_PHASE3_RESIDUAL_DISPOSITION_SLICE,
    ).toBe(fromScanner);
    expect(
      CRI_ASSURANCE_LEAF_EXTRACT_PHASE3_RESIDUAL_DISPOSITION.moduleId,
    ).toBe("phase-3-residual-disposition");
    expect(CRI_ASSURANCE_LEAF_EXTRACT_PHASE3_RESIDUAL_DISPOSITION.fromPath).toBe(
      "cvr/phase-3-residual-disposition.ts",
    );
    expect(CRI_ASSURANCE_LEAF_EXTRACT_PHASE3_RESIDUAL_DISPOSITION.toPath).toBe(
      "capabilities/assurance/phase-3-residual-disposition.ts",
    );
    expect(CRI_ASSURANCE_LEAF_EXTRACT_PHASE3_RESIDUAL_DISPOSITION.status).toBe(
      "LEAF_EXTRACT",
    );
    expect(
      CRI_ASSURANCE_LEAF_EXTRACT_PHASE3_RESIDUAL_DISPOSITION.movesPerformed,
    ).toBe(true);
    expect(
      CRI_ASSURANCE_LEAF_EXTRACT_PHASE3_RESIDUAL_DISPOSITION.compatibilityReExportAtOldPath,
    ).toBe(true);
    expect(
      CRI_ASSURANCE_LEAF_EXTRACT_PHASE3_RESIDUAL_DISPOSITION.massMove,
    ).toBe(false);
    expect(
      CRI_ASSURANCE_LEAF_EXTRACT_PHASE3_RESIDUAL_DISPOSITION.reversible,
    ).toBe(true);
    expect(
      CRI_ASSURANCE_LEAF_EXTRACT_PHASE3_RESIDUAL_DISPOSITION.weakensEvidenceIsolation,
    ).toBe(false);
    expect(
      CRI_ASSURANCE_LEAF_EXTRACT_PHASE3_RESIDUAL_DISPOSITION.weakensIdentityAuth,
    ).toBe(false);
    expect(
      CRI_ASSURANCE_LEAF_EXTRACT_PHASE3_RESIDUAL_DISPOSITION.rewritesAssuranceVerdicts,
    ).toBe(false);
    expect(
      CRI_ASSURANCE_LEAF_EXTRACT_PHASE3_RESIDUAL_DISPOSITION.authorizesPhase3Product,
    ).toBe(false);
    expect(
      CRI_ASSURANCE_LEAF_EXTRACT_PHASE3_RESIDUAL_DISPOSITION.emitsPhase3Authorized,
    ).toBe(false);
  });

  it("hosts SoT under capabilities/assurance and keeps cvr path as thin re-export", () => {
    const leaf = path.join(
      process.cwd(),
      "capabilities/assurance/phase-3-residual-disposition.ts",
    );
    const oldPath = path.join(
      process.cwd(),
      "cvr/phase-3-residual-disposition.ts",
    );
    expect(fs.existsSync(leaf)).toBe(true);
    expect(fs.existsSync(oldPath)).toBe(true);
    const leafSrc = fs.readFileSync(leaf, "utf8");
    const oldSrc = fs.readFileSync(oldPath, "utf8");
    expect(leafSrc).toMatch(
      /export function buildPhase3ResidualDispositionEvidence/,
    );
    expect(leafSrc).toMatch(/from ["']\.\/phase-3-kickoff-gate["']/);
    expect(oldSrc).not.toMatch(
      /export function buildPhase3ResidualDispositionEvidence/,
    );
    expect(oldSrc).toMatch(
      /from ["']\.\.\/capabilities\/assurance\/phase-3-residual-disposition["']/,
    );
    expect(oldSrc).toMatch(/Compatibility re-export/);
  });

  it("preserves before/after behavior: same identity and honesty", () => {
    expect(PHASE3_RESIDUAL_DISPOSITION_HONESTY_STATUS).toBe(FromCvr);
    expect(PHASE3_RESIDUAL_DISPOSITION_HONESTY_STATUS).toBe(FromLeaf);
    expect(buildPhase3ResidualDispositionEvidence).toBe(BuildFromCvr);
    expect(buildPhase3ResidualDispositionEvidence).toBe(BuildFromLeaf);
    expect(phase3ResidualDispositionDigest).toBe(DigestFromCvr);
    expect(phase3ResidualDispositionDigest).toBe(DigestFromLeaf);

    const evidence = buildPhase3ResidualDispositionEvidence();
    expect(evidence.phase3ImplementationState).toBe(PHASE3_IMPLEMENTATION_STATE);
    expect(evidence.phase3ImplementationState).toBe("NOT_AUTHORIZED");
    expect(evidence.acceptedRiskCount).toBe(0);
    expect(evidence.productRemediationCount).toBe(0);
    expect(phase3ResidualDispositionDigest(evidence)).toMatch(/^[a-f0-9]{64}$/);
  });

  it("records cvr→capabilities compat edges without unexpected violations", () => {
    const result = scanBoundaries();
    expect(result.phase0CrossPackageEdgeCount).toBe(352);
    // B65 tip was 515; later leaf extracts may change the tip count.
    expect(result.crossPackageEdgeCount).toBeGreaterThanOrEqual(515);
    const cvrCap = result.edgeCounts.find(
      (e) => e.from === "cvr" && e.to === "capabilities",
    );
    expect((cvrCap?.count ?? 0)).toBeGreaterThanOrEqual(16);
    expect(result.unexpectedViolations).toEqual([]);
    expect(result.unexpectedCycles).toEqual([]);
    expect(result.missingSot).toEqual([]);
  });
});
