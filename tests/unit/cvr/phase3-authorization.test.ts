/**
 * CVR-01 Phase 3 product authorization lock.
 */
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  PHASE3_ACCEPTED_RISK_COUNT,
  PHASE3_AUTHORIZATION_STATUS,
  PHASE3_AUTHORIZED_TRUST_CLASS,
  PHASE3_AUTH_EVIDENCE_PATH,
  PHASE3_AUTH_NON_CLAIMS,
  PHASE3_AUTH_PACK_DOCUMENTS,
  PHASE3_CRI00_TRACKING,
  PHASE3_IMPLEMENTATION_STATUS,
  PHASE3_ORG_AUTHORITATIVE_CONFIRMED_STATE,
  PHASE3_OWNER_STATE,
  assertPhase3ApprovalChecked,
  assertPhase3AuthorizationEvidenceConsistent,
  assertPhase3ExecutionTreesPresent,
  buildPhase3AuthorizationEvidence,
  phase3AuthorizationDigest,
} from "../../../cvr/phase-3-authorization";
import {
  assertPhase3KickoffEvidenceConsistent,
  parsePhase3ApprovalCheckbox,
} from "../../../cvr/phase-3-kickoff-gate";
import { PHASE3_RESIDUAL_PINNED_KICKOFF } from "../../../cvr/phase-3-residual-disposition";

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");

function readRepo(rel: string): string {
  return readFileSync(path.join(REPO, rel), "utf8");
}

describe("Phase 3 product authorization (PHASE_3_AUTHORIZED)", () => {
  it("locks PHASE_3_AUTHORIZED with lab trust class and CRI-00 EXTERNAL_HOLD", () => {
    const evidence = buildPhase3AuthorizationEvidence();
    expect(evidence.authorizationStatus).toBe("PHASE_3_AUTHORIZED");
    expect(evidence.authorizationStatus).toBe(PHASE3_AUTHORIZATION_STATUS);
    expect(evidence.implementationStatus).toBe(PHASE3_IMPLEMENTATION_STATUS);
    expect(evidence.authorizedTrustClass).toBe(PHASE3_AUTHORIZED_TRUST_CLASS);
    expect(evidence.orgAuthoritativeConfirmedState).toBe(
      PHASE3_ORG_AUTHORITATIVE_CONFIRMED_STATE,
    );
    expect(evidence.cri00Tracking).toBe("EXTERNAL_HOLD");
    expect(evidence.cri00Tracking).toBe(PHASE3_CRI00_TRACKING);
    expect(evidence.cri00Disposition).toBe(
      "CRI_00_RESIDUAL_DISPOSITION_INCOMPLETE",
    );
    expect(evidence.acceptedRiskCount).toBe(0);
    expect(evidence.acceptedRiskCount).toBe(PHASE3_ACCEPTED_RISK_COUNT);
    expect(evidence.ownerState).toBe("OWNER_UNKNOWN");
    expect(evidence.ownerState).toBe(PHASE3_OWNER_STATE);
    expect(evidence.selfApproved).toBe(false);
    expect(evidence.nonClaims).toEqual([...PHASE3_AUTH_NON_CLAIMS]);
    expect(evidence.nonClaims).toContain("not_self_approved");
    expect(evidence.nonClaims).toContain("not_owners_invented");
    expect(evidence.nonClaims).toContain(
      "not_integrity_trusted_org_authoritative_confirmed",
    );
  });

  it("evidence JSON matches module exports and digest", () => {
    const onDisk = assertPhase3AuthorizationEvidenceConsistent(REPO);
    expect(onDisk.digest).toBe(phase3AuthorizationDigest());
    expect(onDisk.digest).toMatch(/^[a-f0-9]{64}$/);
    expect(onDisk.evidencePath).toBe(PHASE3_AUTH_EVIDENCE_PATH);
  });

  it("preserves frozen kickoff-gate digest and requires execution trees", () => {
    const kickoff = assertPhase3KickoffEvidenceConsistent(REPO);
    expect(kickoff.digest).toBe(PHASE3_RESIDUAL_PINNED_KICKOFF.evidenceDigest);
    assertPhase3ExecutionTreesPresent(REPO);
    expect(existsSync(path.join(REPO, "docs/cvr-01/phase-3"))).toBe(true);
    expect(existsSync(path.join(REPO, "cvr/exposure"))).toBe(true);
    expect(existsSync(path.join(REPO, "cvr/organizational-exposure"))).toBe(
      true,
    );
  });

  it("requires APPROVED checkbox checked under product authorization", () => {
    assertPhase3ApprovalChecked(REPO);
    const controls = readRepo(
      "docs/cvr-01/phase-3-kickoff/authorization-request.md",
    );
    expect(parsePhase3ApprovalCheckbox(controls).phase3Approved).toBe(true);
  });

  it("pack documents exist and carry PHASE_3_AUTHORIZED + EXTERNAL_HOLD honesty", () => {
    for (const rel of PHASE3_AUTH_PACK_DOCUMENTS) {
      expect(existsSync(path.join(REPO, rel)), rel).toBe(true);
      const body = readRepo(rel);
      expect(body).toContain("PHASE_3_AUTHORIZED");
      expect(body).toMatch(/EXTERNAL_HOLD|CRI_00_RESIDUAL_DISPOSITION_INCOMPLETE/);
      expect(body).toContain("OWNER_UNKNOWN");
      expect(body).toMatch(/NOT APPROVED|not self-approve|Independent Reviewer/i);
      expect(body).not.toMatch(/\bis enterprise ready\b/i);
      expect(body).not.toMatch(/ACCEPTED_RISK\s*=\s*[1-9]/);
    }
  });

  it("docs/README current-position summary agrees with PHASE_3_AUTHORIZED (not stale NOT_AUTHORIZED)", () => {
    const index = readRepo("docs/README.md");
    expect(index).toContain("PHASE_3_AUTHORIZED");
    expect(index).toMatch(/EXTERNAL_HOLD/);
    expect(index).toContain("OWNER_UNKNOWN");
    expect(index).toMatch(/ACCEPTED_RISK\s*=\s*0/);
    expect(index).toMatch(/cvr-01\/phase-3/);
    // Live summary must not still claim Phase 3 implementation is NOT_AUTHORIZED.
    expect(index).not.toMatch(
      /Phase 3 implementation still\s+\*{0,2}`?NOT_AUTHORIZED`?/i,
    );
    expect(index).not.toMatch(
      /\|\s*Phase 3[^\n]*implementation still[^\n]*NOT_AUTHORIZED/i,
    );
  });

  it("preserves ASSURANCE-BOUNDARY non-certification language", () => {
    const boundary = readRepo("docs/evidence/external/ASSURANCE-BOUNDARY.md");
    expect(boundary).toMatch(/not third-party certification/i);
    expect(boundary.length).toBeGreaterThan(100);
  });
});
