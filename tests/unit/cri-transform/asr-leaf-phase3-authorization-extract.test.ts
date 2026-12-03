import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  CRI_ASSURANCE_LEAF_EXTRACT_PHASE3_AUTHORIZATION,
  CRI_TRANSFORM_ASSURANCE_LEAF_PHASE3_AUTHORIZATION_SLICE,
  PHASE3_AUTHORIZATION_STATUS,
  PHASE3_CRI00_TRACKING,
  PHASE3_ACCEPTED_RISK_COUNT,
  buildPhase3AuthorizationEvidence,
  phase3AuthorizationDigest,
} from "../../../capabilities/assurance";
import {
  PHASE3_AUTHORIZATION_STATUS as FromCvr,
  buildPhase3AuthorizationEvidence as BuildFromCvr,
  phase3AuthorizationDigest as DigestFromCvr,
} from "../../../cvr/phase-3-authorization";
import {
  PHASE3_AUTHORIZATION_STATUS as FromLeaf,
  buildPhase3AuthorizationEvidence as BuildFromLeaf,
  phase3AuthorizationDigest as DigestFromLeaf,
} from "../../../capabilities/assurance/phase-3-authorization";
import {
  CRI_TRANSFORM_ASSURANCE_LEAF_PHASE3_AUTHORIZATION_SLICE as fromScanner,
  scanBoundaries,
} from "../../../scripts/cri-module-boundaries";

describe(CRI_TRANSFORM_ASSURANCE_LEAF_PHASE3_AUTHORIZATION_SLICE, () => {
  it("records a reversible Assurance phase-3-authorization leaf extract with compat re-export metadata", () => {
    expect(CRI_TRANSFORM_ASSURANCE_LEAF_PHASE3_AUTHORIZATION_SLICE).toBe(
      fromScanner,
    );
    expect(CRI_ASSURANCE_LEAF_EXTRACT_PHASE3_AUTHORIZATION.moduleId).toBe(
      "phase-3-authorization",
    );
    expect(CRI_ASSURANCE_LEAF_EXTRACT_PHASE3_AUTHORIZATION.fromPath).toBe(
      "cvr/phase-3-authorization.ts",
    );
    expect(CRI_ASSURANCE_LEAF_EXTRACT_PHASE3_AUTHORIZATION.toPath).toBe(
      "capabilities/assurance/phase-3-authorization.ts",
    );
    expect(CRI_ASSURANCE_LEAF_EXTRACT_PHASE3_AUTHORIZATION.status).toBe(
      "LEAF_EXTRACT",
    );
    expect(
      CRI_ASSURANCE_LEAF_EXTRACT_PHASE3_AUTHORIZATION.movesPerformed,
    ).toBe(true);
    expect(
      CRI_ASSURANCE_LEAF_EXTRACT_PHASE3_AUTHORIZATION.compatibilityReExportAtOldPath,
    ).toBe(true);
    expect(CRI_ASSURANCE_LEAF_EXTRACT_PHASE3_AUTHORIZATION.massMove).toBe(
      false,
    );
    expect(CRI_ASSURANCE_LEAF_EXTRACT_PHASE3_AUTHORIZATION.reversible).toBe(
      true,
    );
    expect(
      CRI_ASSURANCE_LEAF_EXTRACT_PHASE3_AUTHORIZATION.weakensEvidenceIsolation,
    ).toBe(false);
    expect(
      CRI_ASSURANCE_LEAF_EXTRACT_PHASE3_AUTHORIZATION.weakensIdentityAuth,
    ).toBe(false);
    expect(
      CRI_ASSURANCE_LEAF_EXTRACT_PHASE3_AUTHORIZATION.rewritesAssuranceVerdicts,
    ).toBe(false);
    expect(
      CRI_ASSURANCE_LEAF_EXTRACT_PHASE3_AUTHORIZATION.expandsPhase3ProductScope,
    ).toBe(false);
    expect(
      CRI_ASSURANCE_LEAF_EXTRACT_PHASE3_AUTHORIZATION.reopensCri00ExternalHold,
    ).toBe(false);
    expect(
      CRI_ASSURANCE_LEAF_EXTRACT_PHASE3_AUTHORIZATION.inventsAcceptedRiskOwners,
    ).toBe(false);
  });

  it("hosts SoT under capabilities/assurance and keeps cvr path as thin re-export", () => {
    const leaf = path.join(
      process.cwd(),
      "capabilities/assurance/phase-3-authorization.ts",
    );
    const oldPath = path.join(process.cwd(), "cvr/phase-3-authorization.ts");
    expect(fs.existsSync(leaf)).toBe(true);
    expect(fs.existsSync(oldPath)).toBe(true);
    const leafSrc = fs.readFileSync(leaf, "utf8");
    const oldSrc = fs.readFileSync(oldPath, "utf8");
    expect(leafSrc).toMatch(/export function buildPhase3AuthorizationEvidence/);
    expect(leafSrc).toMatch(/from ["']\.\/phase-3-kickoff-gate["']/);
    expect(leafSrc).toMatch(/from ["']\.\/phase-3-residual-disposition["']/);
    expect(oldSrc).not.toMatch(
      /export function buildPhase3AuthorizationEvidence/,
    );
    expect(oldSrc).toMatch(
      /from ["']\.\.\/capabilities\/assurance\/phase-3-authorization["']/,
    );
    expect(oldSrc).toMatch(/Compatibility re-export/);
  });

  it("preserves before/after behavior: same identity and honesty", () => {
    expect(PHASE3_AUTHORIZATION_STATUS).toBe(FromCvr);
    expect(PHASE3_AUTHORIZATION_STATUS).toBe(FromLeaf);
    expect(PHASE3_AUTHORIZATION_STATUS).toBe("PHASE_3_AUTHORIZED");
    expect(PHASE3_CRI00_TRACKING).toBe("EXTERNAL_HOLD");
    expect(PHASE3_ACCEPTED_RISK_COUNT).toBe(0);
    expect(buildPhase3AuthorizationEvidence).toBe(BuildFromCvr);
    expect(buildPhase3AuthorizationEvidence).toBe(BuildFromLeaf);
    expect(phase3AuthorizationDigest).toBe(DigestFromCvr);
    expect(phase3AuthorizationDigest).toBe(DigestFromLeaf);

    const evidence = buildPhase3AuthorizationEvidence();
    expect(evidence.acceptedRiskCount).toBe(0);
    expect(evidence.cri00Tracking).toBe("EXTERNAL_HOLD");
    expect(phase3AuthorizationDigest(evidence)).toMatch(/^[a-f0-9]{64}$/);
  });

  it("records cvr→capabilities compat edges without unexpected violations", () => {
    const result = scanBoundaries();
    expect(result.phase0CrossPackageEdgeCount).toBe(352);
    // B66 tip was 516; later leaf extracts may change the tip count.
    expect(result.crossPackageEdgeCount).toBeGreaterThanOrEqual(516);
    const cvrCap = result.edgeCounts.find(
      (e) => e.from === "cvr" && e.to === "capabilities",
    );
    expect((cvrCap?.count ?? 0)).toBeGreaterThanOrEqual(18);
    expect(result.unexpectedViolations).toEqual([]);
    expect(result.unexpectedCycles).toEqual([]);
    expect(result.missingSot).toEqual([]);
  });
});
