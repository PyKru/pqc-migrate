/**
 * CVR-01 Phase 3 kickoff / CRI-01 readiness authorization-gate lock.
 */
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  CRI01_PHASE3_READINESS_STATE,
  PHASE3_AUTHORIZED_FORBIDDEN,
  PHASE3_IMPLEMENTATION_STATE,
  PHASE3_KICKOFF_ENFORCEMENT_ACTION,
  PHASE3_KICKOFF_EVIDENCE_PATH,
  PHASE3_KICKOFF_NON_CLAIMS,
  PHASE3_KICKOFF_OWNER_STATE,
  PHASE3_KICKOFF_PACK_DOCUMENTS,
  PHASE3_KICKOFF_PRODUCT_BASELINE,
  PHASE3_KICKOFF_READINESS_STATUS,
  assertPhase3ExecutionTreesAbsent,
  assertPhase3KickoffEvidenceConsistent,
  buildPhase3KickoffGateEvidence,
  phase3KickoffGateDigest,
} from "../../../cvr/phase-3-kickoff-gate";

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");

function readRepo(rel: string): string {
  return readFileSync(path.join(REPO, rel), "utf8");
}

describe("Phase 3 kickoff / CRI-01 readiness authorization gate", () => {
  it("keeps Phase 3 NOT_AUTHORIZED, CRI-01 not ready, and enforcement STOP", () => {
    const evidence = buildPhase3KickoffGateEvidence();
    expect(evidence.kickoffReadinessStatus).toBe(
      "PHASE_3_KICKOFF_READINESS_COMPLETE",
    );
    expect(evidence.kickoffReadinessStatus).toBe(
      PHASE3_KICKOFF_READINESS_STATUS,
    );
    expect(evidence.phase3ImplementationState).toBe("NOT_AUTHORIZED");
    expect(evidence.phase3ImplementationState).toBe(
      PHASE3_IMPLEMENTATION_STATE,
    );
    expect(evidence.cri01Phase3ReadinessState).toBe(
      "NOT_READY_FOR_PHASE3_AUTHORIZATION",
    );
    expect(evidence.cri01Phase3ReadinessState).toBe(
      CRI01_PHASE3_READINESS_STATE,
    );
    expect(evidence.enforcementAction).toBe("STOP_NO_IMPLEMENTATION");
    expect(evidence.enforcementAction).toBe(
      PHASE3_KICKOFF_ENFORCEMENT_ACTION,
    );
    expect(evidence.approvalEvidence).toBeNull();
    expect(evidence.implementationArtifactsCreated).toBe(false);
    expect(evidence.executionTreesAbsent).toBe(true);
    expect(evidence.acceptedRiskCount).toBe(0);
    expect(evidence.ownerState).toBe("OWNER_UNKNOWN");
    expect(evidence.ownerState).toBe(PHASE3_KICKOFF_OWNER_STATE);
    expect(evidence.productBaselinePreserved).toBe(
      PHASE3_KICKOFF_PRODUCT_BASELINE,
    );
    expect(evidence.nonClaims).toEqual([...PHASE3_KICKOFF_NON_CLAIMS]);
    expect(evidence.nonClaims).toContain("not_self_approved");
    expect(evidence.nonClaims).toContain("not_phase_3_authorized");
    expect(evidence.nonClaims).toContain("not_owners_invented");
    expect(evidence.nonClaims).toContain("not_org_accepted_risk");
  });

  it("evidence JSON matches module exports and digest", () => {
    const onDisk = assertPhase3KickoffEvidenceConsistent(REPO);
    expect(onDisk.digest).toBe(phase3KickoffGateDigest());
    expect(onDisk.digest).toMatch(/^[a-f0-9]{64}$/);
    expect(onDisk.evidencePath).toBe(PHASE3_KICKOFF_EVIDENCE_PATH);
  });

  it("pack documents exist and carry NOT_AUTHORIZED + readiness complete", () => {
    for (const rel of PHASE3_KICKOFF_PACK_DOCUMENTS) {
      const full = path.join(REPO, rel);
      expect(existsSync(full), rel).toBe(true);
      const body = readRepo(rel);
      expect(body).toContain("NOT_AUTHORIZED");
    }
    const readiness = readRepo(
      "docs/cvr-01/phase-3-kickoff/kickoff-readiness.md",
    );
    expect(readiness).toContain(PHASE3_KICKOFF_READINESS_STATUS);
    expect(readiness).toContain("NOT APPROVED");
    expect(readiness).toMatch(/does \*\*not\*\* check \*\*APPROVED\*\*/i);
    expect(readiness).toContain(CRI01_PHASE3_READINESS_STATE);
  });

  it("keeps frozen kickoff evidence without approvalEvidence; controls may be superseded", () => {
    const evidence = buildPhase3KickoffGateEvidence();
    // Historical kickoff SoT never embeds approval evidence.
    expect(evidence.approvalEvidence).toBeNull();
    expect(evidence.phase3ImplementationState).toBe("NOT_AUTHORIZED");
    const controls = readRepo(
      "docs/cvr-01/phase-3-kickoff/authorization-request.md",
    );
    expect(controls).toContain(PHASE3_KICKOFF_READINESS_STATUS);
    // Product authorization may check APPROVED later; kickoff module remains frozen.
    expect(controls).toMatch(/Historical kickoff machine state[\s\S]*NOT_AUTHORIZED/);
  });

  it("records historical executionTreesAbsent in frozen kickoff module (product trees are separate)", () => {
    const evidence = buildPhase3KickoffGateEvidence();
    expect(evidence.executionTreesAbsent).toBe(true);
    expect(evidence.implementationArtifactsCreated).toBe(false);
    // Product authorization may create trees later; kickoff module still asserts historical absence contract.
    expect(PHASE3_IMPLEMENTATION_STATE).toBe("NOT_AUTHORIZED");
    // Do not call assertPhase3ExecutionTreesAbsent against a tip that later authorized product trees.
    expect(typeof assertPhase3ExecutionTreesAbsent).toBe("function");
  });

  it("pack-local gate status JSON agrees with NOT_AUTHORIZED + STOP", () => {
    const raw = JSON.parse(
      readRepo("docs/cvr-01/phase-3-kickoff/authorization-gate-status.json"),
    ) as {
      kickoffReadinessStatus: string;
      enforcementAction: string;
      phase3: {
        state: string;
        implementationArtifactsCreated: boolean;
        acceptedRiskCount: number;
        ownerState: string;
        cri01Phase3ReadinessState: string;
      };
    };
    expect(raw.kickoffReadinessStatus).toBe(PHASE3_KICKOFF_READINESS_STATUS);
    expect(raw.enforcementAction).toBe(PHASE3_KICKOFF_ENFORCEMENT_ACTION);
    expect(raw.phase3.state).toBe(PHASE3_IMPLEMENTATION_STATE);
    expect(raw.phase3.implementationArtifactsCreated).toBe(false);
    expect(raw.phase3.acceptedRiskCount).toBe(0);
    expect(raw.phase3.ownerState).toBe(PHASE3_KICKOFF_OWNER_STATE);
    expect(raw.phase3.cri01Phase3ReadinessState).toBe(
      CRI01_PHASE3_READINESS_STATE,
    );
  });

  it("preserves ASSURANCE-BOUNDARY non-certification language", () => {
    const boundary = readRepo("docs/evidence/external/ASSURANCE-BOUNDARY.md");
    expect(boundary).toMatch(/not third-party certification/i);
    expect(boundary.length).toBeGreaterThan(100);
  });

  it("forbids positive PHASE_3_AUTHORIZED claims and invented owners", () => {
    for (const rel of PHASE3_KICKOFF_PACK_DOCUMENTS) {
      const body = readRepo(rel);
      // Prohibition language may name the forbidden token; positive status claims may not.
      const withoutProhibitions = body.replace(
        /\*{0,2}do(?:es)?\s+\*{0,2}not\*{0,2}\s+emit\s+`?PHASE_3_AUTHORIZED`?\*{0,2}\.?/gi,
        "",
      );
      expect(withoutProhibitions).not.toContain(PHASE3_AUTHORIZED_FORBIDDEN);
      // No table/status cell that asserts PHASE_3_AUTHORIZED as the value.
      expect(body).not.toMatch(
        /\|\s*\*{0,2}`?PHASE_3_AUTHORIZED`?\*{0,2}\s*\|/,
      );
      expect(body).not.toMatch(/\bis enterprise ready\b/i);
      expect(body).not.toMatch(/ACCEPTED_RISK\s*=\s*[1-9]/);
      expect(body).not.toMatch(/ownerState["']?\s*:\s*["'](?!OWNER_UNKNOWN)/);
    }
  });

  it("readiness matrix keeps CRI-00 incomplete and owners unknown", () => {
    const matrix = readRepo(
      "docs/cvr-01/phase-3-kickoff/cri-01-readiness-matrix.md",
    );
    expect(matrix).toContain("CRI_00_RESIDUAL_DISPOSITION_INCOMPLETE");
    expect(matrix).toContain("OWNER_UNKNOWN");
    expect(matrix).toContain("NOT_READY_FOR_PHASE3_AUTHORIZATION");
    expect(matrix).toMatch(/Do not invent ACCEPTED_RISK owners/i);
  });
});
