import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  CRI_ASSURANCE_LEAF_EXTRACT_EXPOSURE,
  CRI_TRANSFORM_ASSURANCE_LEAF_EXPOSURE_SLICE,
  decideExposureAuthority,
  assertOrgAuthoritativeConfirmedAllowed,
  determineExposures,
  prioritizeRisks,
  runPhase3ExposurePipeline,
} from "../../../capabilities/assurance";
import {
  decideExposureAuthority as FromCvr,
  assertOrgAuthoritativeConfirmedAllowed as AssertFromCvr,
  determineExposures as DetermineFromCvr,
  prioritizeRisks as PrioritizeFromCvr,
  runPhase3ExposurePipeline as PipelineFromCvr,
} from "../../../cvr/exposure";
import {
  decideExposureAuthority as FromLeaf,
  assertOrgAuthoritativeConfirmedAllowed as AssertFromLeaf,
  determineExposures as DetermineFromLeaf,
  prioritizeRisks as PrioritizeFromLeaf,
  runPhase3ExposurePipeline as PipelineFromLeaf,
} from "../../../capabilities/assurance/exposure";
import {
  decideExposureAuthority as FromTrustGate,
} from "../../../cvr/exposure/trust-gate";
import {
  CRI_TRANSFORM_ASSURANCE_LEAF_EXPOSURE_SLICE as fromScanner,
  scanBoundaries,
} from "../../../scripts/cri-module-boundaries";

describe(CRI_TRANSFORM_ASSURANCE_LEAF_EXPOSURE_SLICE, () => {
  it("records a reversible Assurance exposure directory extract with compat barrel metadata", () => {
    expect(CRI_TRANSFORM_ASSURANCE_LEAF_EXPOSURE_SLICE).toBe(fromScanner);
    expect(CRI_ASSURANCE_LEAF_EXTRACT_EXPOSURE.moduleId).toBe("exposure");
    expect(CRI_ASSURANCE_LEAF_EXTRACT_EXPOSURE.fromPath).toBe("cvr/exposure/");
    expect(CRI_ASSURANCE_LEAF_EXTRACT_EXPOSURE.toPath).toBe(
      "capabilities/assurance/exposure/",
    );
    expect(CRI_ASSURANCE_LEAF_EXTRACT_EXPOSURE.status).toBe("LEAF_EXTRACT");
    expect(CRI_ASSURANCE_LEAF_EXTRACT_EXPOSURE.movesPerformed).toBe(true);
    expect(
      CRI_ASSURANCE_LEAF_EXTRACT_EXPOSURE.compatibilityReExportAtOldPath,
    ).toBe(true);
    expect(CRI_ASSURANCE_LEAF_EXTRACT_EXPOSURE.massMove).toBe(false);
    expect(CRI_ASSURANCE_LEAF_EXTRACT_EXPOSURE.directoryExtract).toBe(true);
    expect(CRI_ASSURANCE_LEAF_EXTRACT_EXPOSURE.reversible).toBe(true);
    expect(CRI_ASSURANCE_LEAF_EXTRACT_EXPOSURE.weakensEvidenceIsolation).toBe(
      false,
    );
    expect(CRI_ASSURANCE_LEAF_EXTRACT_EXPOSURE.weakensIdentityAuth).toBe(false);
    expect(CRI_ASSURANCE_LEAF_EXTRACT_EXPOSURE.rewritesAssuranceVerdicts).toBe(
      false,
    );
    expect(CRI_ASSURANCE_LEAF_EXTRACT_EXPOSURE.reopensCri00ExternalHold).toBe(
      false,
    );
    expect(CRI_ASSURANCE_LEAF_EXTRACT_EXPOSURE.inventsAcceptedRiskOwners).toBe(
      false,
    );
    expect(CRI_ASSURANCE_LEAF_EXTRACT_EXPOSURE.expandsPhase3ProductScope).toBe(
      false,
    );
  });

  it("hosts SoT under capabilities/assurance and keeps cvr path as thin compat barrel", () => {
    const leafDir = path.join(process.cwd(), "capabilities/assurance/exposure");
    const oldDir = path.join(process.cwd(), "cvr/exposure");
    for (const name of [
      "index.ts",
      "trust-gate.ts",
      "determine.ts",
      "risk.ts",
      "pipeline.ts",
      "demo.ts",
    ]) {
      expect(fs.existsSync(path.join(leafDir, name))).toBe(true);
      expect(fs.existsSync(path.join(oldDir, name))).toBe(true);
    }
    const leafGate = fs.readFileSync(path.join(leafDir, "trust-gate.ts"), "utf8");
    const oldGate = fs.readFileSync(path.join(oldDir, "trust-gate.ts"), "utf8");
    const oldIndex = fs.readFileSync(path.join(oldDir, "index.ts"), "utf8");
    const leafDemo = fs.readFileSync(path.join(leafDir, "demo.ts"), "utf8");
    expect(leafGate).toMatch(/export function decideExposureAuthority/);
    expect(oldGate).not.toMatch(/export function decideExposureAuthority/);
    expect(oldGate).toMatch(
      /from ["']\.\.\/\.\.\/capabilities\/assurance\/exposure\/trust-gate["']/,
    );
    expect(oldGate).toMatch(/Compatibility re-export/);
    expect(oldIndex).toMatch(/Compatibility re-export/);
    expect(oldIndex).toMatch(
      /from ["']\.\.\/\.\.\/capabilities\/assurance\/exposure["']/,
    );
    expect(leafDemo).toMatch(
      /from ["']\.\.\/\.\.\/\.\.\/cvr\/research\/pipeline["']/,
    );
  });

  it("preserves before/after behavior: same identity and honesty", () => {
    expect(decideExposureAuthority).toBe(FromCvr);
    expect(decideExposureAuthority).toBe(FromLeaf);
    expect(decideExposureAuthority).toBe(FromTrustGate);
    expect(assertOrgAuthoritativeConfirmedAllowed).toBe(AssertFromCvr);
    expect(assertOrgAuthoritativeConfirmedAllowed).toBe(AssertFromLeaf);
    expect(determineExposures).toBe(DetermineFromCvr);
    expect(determineExposures).toBe(DetermineFromLeaf);
    expect(prioritizeRisks).toBe(PrioritizeFromCvr);
    expect(prioritizeRisks).toBe(PrioritizeFromLeaf);
    expect(runPhase3ExposurePipeline).toBe(PipelineFromCvr);
    expect(runPhase3ExposurePipeline).toBe(PipelineFromLeaf);
    expect(typeof decideExposureAuthority).toBe("function");
  });

  it("records cvr→capabilities compat edges without unexpected violations", () => {
    const result = scanBoundaries();
    expect(result.phase0CrossPackageEdgeCount).toBe(352);
    // B73 tip: +13 vs B72 (cvr→capabilities exposure compat + research pipeline edge).
    expect(result.crossPackageEdgeCount).toBe(550);
    const cvrCap = result.edgeCounts.find(
      (e) => e.from === "cvr" && e.to === "capabilities",
    );
    expect((cvrCap?.count ?? 0)).toBeGreaterThanOrEqual(56);
    expect(result.unexpectedViolations).toEqual([]);
    expect(result.unexpectedCycles).toEqual([]);
    expect(result.missingSot).toEqual([]);
  });
});
