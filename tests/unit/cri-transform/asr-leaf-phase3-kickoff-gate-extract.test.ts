import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  CRI_ASSURANCE_LEAF_EXTRACT_PHASE3_KICKOFF_GATE,
  CRI_TRANSFORM_ASSURANCE_LEAF_PHASE3_KICKOFF_GATE_SLICE,
  PHASE3_IMPLEMENTATION_STATE,
  PHASE3_KICKOFF_READINESS_STATUS,
  PHASE3_AUTHORIZED_FORBIDDEN,
  buildPhase3KickoffGateEvidence,
  phase3KickoffGateDigest,
} from "../../../capabilities/assurance";
import {
  PHASE3_IMPLEMENTATION_STATE as FromCvr,
  PHASE3_KICKOFF_READINESS_STATUS as StatusFromCvr,
  buildPhase3KickoffGateEvidence as BuildFromCvr,
  phase3KickoffGateDigest as DigestFromCvr,
} from "../../../cvr/phase-3-kickoff-gate";
import {
  PHASE3_IMPLEMENTATION_STATE as FromLeaf,
  buildPhase3KickoffGateEvidence as BuildFromLeaf,
  phase3KickoffGateDigest as DigestFromLeaf,
} from "../../../capabilities/assurance/phase-3-kickoff-gate";
import {
  CRI_TRANSFORM_ASSURANCE_LEAF_PHASE3_KICKOFF_GATE_SLICE as fromScanner,
  scanBoundaries,
} from "../../../scripts/cri-module-boundaries";

describe(CRI_TRANSFORM_ASSURANCE_LEAF_PHASE3_KICKOFF_GATE_SLICE, () => {
  it("records a reversible Assurance phase-3-kickoff-gate leaf extract with compat re-export metadata", () => {
    expect(CRI_TRANSFORM_ASSURANCE_LEAF_PHASE3_KICKOFF_GATE_SLICE).toBe(
      fromScanner,
    );
    expect(CRI_ASSURANCE_LEAF_EXTRACT_PHASE3_KICKOFF_GATE.moduleId).toBe(
      "phase-3-kickoff-gate",
    );
    expect(CRI_ASSURANCE_LEAF_EXTRACT_PHASE3_KICKOFF_GATE.fromPath).toBe(
      "cvr/phase-3-kickoff-gate.ts",
    );
    expect(CRI_ASSURANCE_LEAF_EXTRACT_PHASE3_KICKOFF_GATE.toPath).toBe(
      "capabilities/assurance/phase-3-kickoff-gate.ts",
    );
    expect(CRI_ASSURANCE_LEAF_EXTRACT_PHASE3_KICKOFF_GATE.status).toBe(
      "LEAF_EXTRACT",
    );
    expect(CRI_ASSURANCE_LEAF_EXTRACT_PHASE3_KICKOFF_GATE.movesPerformed).toBe(
      true,
    );
    expect(
      CRI_ASSURANCE_LEAF_EXTRACT_PHASE3_KICKOFF_GATE.compatibilityReExportAtOldPath,
    ).toBe(true);
    expect(CRI_ASSURANCE_LEAF_EXTRACT_PHASE3_KICKOFF_GATE.massMove).toBe(false);
    expect(CRI_ASSURANCE_LEAF_EXTRACT_PHASE3_KICKOFF_GATE.reversible).toBe(
      true,
    );
    expect(
      CRI_ASSURANCE_LEAF_EXTRACT_PHASE3_KICKOFF_GATE.weakensEvidenceIsolation,
    ).toBe(false);
    expect(
      CRI_ASSURANCE_LEAF_EXTRACT_PHASE3_KICKOFF_GATE.weakensIdentityAuth,
    ).toBe(false);
    expect(
      CRI_ASSURANCE_LEAF_EXTRACT_PHASE3_KICKOFF_GATE.rewritesAssuranceVerdicts,
    ).toBe(false);
    expect(
      CRI_ASSURANCE_LEAF_EXTRACT_PHASE3_KICKOFF_GATE.authorizesPhase3Product,
    ).toBe(false);
    expect(
      CRI_ASSURANCE_LEAF_EXTRACT_PHASE3_KICKOFF_GATE.emitsPhase3Authorized,
    ).toBe(false);
  });

  it("hosts SoT under capabilities/assurance and keeps cvr path as thin re-export", () => {
    const leaf = path.join(
      process.cwd(),
      "capabilities/assurance/phase-3-kickoff-gate.ts",
    );
    const oldPath = path.join(process.cwd(), "cvr/phase-3-kickoff-gate.ts");
    expect(fs.existsSync(leaf)).toBe(true);
    expect(fs.existsSync(oldPath)).toBe(true);
    const leafSrc = fs.readFileSync(leaf, "utf8");
    const oldSrc = fs.readFileSync(oldPath, "utf8");
    expect(leafSrc).toMatch(/export function buildPhase3KickoffGateEvidence/);
    expect(leafSrc).toMatch(/PHASE_3_AUTHORIZED/);
    expect(oldSrc).not.toMatch(/export function buildPhase3KickoffGateEvidence/);
    expect(oldSrc).toMatch(
      /from ["']\.\.\/capabilities\/assurance\/phase-3-kickoff-gate["']/,
    );
    expect(oldSrc).toMatch(/Compatibility re-export/);
  });

  it("preserves before/after behavior: same identity and honesty", () => {
    expect(PHASE3_IMPLEMENTATION_STATE).toBe(FromCvr);
    expect(PHASE3_IMPLEMENTATION_STATE).toBe(FromLeaf);
    expect(PHASE3_IMPLEMENTATION_STATE).toBe("NOT_AUTHORIZED");
    expect(PHASE3_KICKOFF_READINESS_STATUS).toBe(StatusFromCvr);
    expect(PHASE3_AUTHORIZED_FORBIDDEN).toBe("PHASE_3_AUTHORIZED");
    expect(buildPhase3KickoffGateEvidence).toBe(BuildFromCvr);
    expect(buildPhase3KickoffGateEvidence).toBe(BuildFromLeaf);
    expect(phase3KickoffGateDigest).toBe(DigestFromCvr);
    expect(phase3KickoffGateDigest).toBe(DigestFromLeaf);

    const evidence = buildPhase3KickoffGateEvidence();
    expect(evidence.phase3ImplementationState).toBe("NOT_AUTHORIZED");
    expect(evidence.implementationArtifactsCreated).toBe(false);
    expect(evidence.approvalEvidence).toBeNull();
    expect(phase3KickoffGateDigest(evidence)).toMatch(/^[a-f0-9]{64}$/);
  });

  it("records cvr→capabilities compat edges without unexpected violations", () => {
    const result = scanBoundaries();
    expect(result.phase0CrossPackageEdgeCount).toBe(352);
    // B64 tip was 513; later leaf extracts may change the tip count.
    expect(result.crossPackageEdgeCount).toBeGreaterThanOrEqual(513);
    const cvrCap = result.edgeCounts.find(
      (e) => e.from === "cvr" && e.to === "capabilities",
    );
    expect((cvrCap?.count ?? 0)).toBeGreaterThanOrEqual(14);
    expect(result.unexpectedViolations).toEqual([]);
    expect(result.unexpectedCycles).toEqual([]);
    expect(result.missingSot).toEqual([]);
  });
});
