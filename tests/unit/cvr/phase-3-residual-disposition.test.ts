/**
 * CVR-01 Phase 3 kickoff — N-CRCR6-01…04 residual disposition honesty locks.
 *
 * Docs/gates only — not Phase 3 product authorization.
 */
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  assertPhase3KickoffEvidenceConsistent,
  PHASE3_AUTHORIZED_FORBIDDEN,
  PHASE3_IMPLEMENTATION_STATE,
  PHASE3_KICKOFF_READINESS_STATUS,
  parsePhase3ApprovalCheckbox,
} from "../../../cvr/phase-3-kickoff-gate";
import {
  PHASE3_BOUNDARY_PROPOSAL_STATUS,
  PHASE3_RESIDUAL_DISPOSITION_HONESTY_STATUS,
  PHASE3_RESIDUAL_DISPOSITION_RETENTION_STATUS,
  PHASE3_RESIDUAL_EVIDENCE_PATH,
  PHASE3_RESIDUAL_IDS,
  PHASE3_RESIDUAL_NON_CLAIMS,
  PHASE3_RESIDUAL_PACK_DOCUMENTS,
  PHASE3_RESIDUAL_PINNED_KICKOFF,
  PHASE3_RESIDUAL_POSTURE,
  assertPhase3ResidualDispositionEvidenceConsistent,
  buildPhase3ResidualDispositionEvidence,
  phase3ResidualDispositionDigest,
} from "../../../cvr/phase-3-residual-disposition";

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");

function readRepo(rel: string): string {
  return readFileSync(path.join(REPO, rel), "utf8");
}

describe("Phase 3 residual disposition honesty (N-CRCR6-01…04)", () => {
  it("pins honesty/retention with Phase 3 still NOT_AUTHORIZED and zero owners", () => {
    const evidence = buildPhase3ResidualDispositionEvidence();
    expect(evidence.honestyStatus).toBe(
      "PHASE_3_RESIDUAL_DISPOSITION_HONESTY_COMPLETE",
    );
    expect(evidence.honestyStatus).toBe(
      PHASE3_RESIDUAL_DISPOSITION_HONESTY_STATUS,
    );
    expect(evidence.retentionStatus).toBe("PHASE_3_KICKOFF_RESIDUALS_RETAINED");
    expect(evidence.retentionStatus).toBe(
      PHASE3_RESIDUAL_DISPOSITION_RETENTION_STATUS,
    );
    expect(evidence.residualIds).toEqual([...PHASE3_RESIDUAL_IDS]);
    expect(evidence.phase3ImplementationState).toBe("NOT_AUTHORIZED");
    expect(evidence.phase3ImplementationState).toBe(
      PHASE3_IMPLEMENTATION_STATE,
    );
    expect(evidence.acceptedRiskCount).toBe(0);
    expect(evidence.ownerState).toBe("OWNER_UNKNOWN");
    expect(evidence.productRemediationCount).toBe(0);
    expect(evidence.boundaryProposalStatus).toBe(
      PHASE3_BOUNDARY_PROPOSAL_STATUS,
    );
    expect(evidence.nonClaims).toEqual([...PHASE3_RESIDUAL_NON_CLAIMS]);
    expect(evidence.nonClaims).toContain("not_self_approved");
    expect(evidence.nonClaims).toContain("not_phase_3_authorized");
    expect(evidence.nonClaims).toContain("not_n_crcr7_bench_ingest_overlap");
    expect(evidence.nonClaims).toContain(
      "not_rewrite_of_phase3_kickoff_gate_digest",
    );
    expect(evidence.pinnedKickoff.kickoffReadinessStatus).toBe(
      PHASE3_KICKOFF_READINESS_STATUS,
    );
    expect(evidence.pinnedKickoff.evidenceDigest).toBe(
      PHASE3_RESIDUAL_PINNED_KICKOFF.evidenceDigest,
    );
  });

  it("evidence JSON matches module exports and digest", () => {
    const onDisk = assertPhase3ResidualDispositionEvidenceConsistent(REPO);
    expect(onDisk.digest).toBe(phase3ResidualDispositionDigest());
    expect(onDisk.digest).toMatch(/^[a-f0-9]{64}$/);
    expect(onDisk.evidencePath).toBe(PHASE3_RESIDUAL_EVIDENCE_PATH);
  });

  it("preserves frozen Phase 3 kickoff gate evidence digest", () => {
    const kickoff = assertPhase3KickoffEvidenceConsistent(REPO);
    expect(kickoff.digest).toBe(PHASE3_RESIDUAL_PINNED_KICKOFF.evidenceDigest);
    expect(kickoff.digest).toBe(
      "fb6148a25b86d23bc562dedc6fd25d2ba4d2d8bb4ba5aae017a71cf73929f45f",
    );
    expect(kickoff.kickoffReadinessStatus).toBe(
      PHASE3_KICKOFF_READINESS_STATUS,
    );
    expect(kickoff.phase3ImplementationState).toBe(PHASE3_IMPLEMENTATION_STATE);
  });

  it("N-CRCR6-01: table-cell guard remains the hard PHASE_3_AUTHORIZED bound", () => {
    expect(PHASE3_RESIDUAL_POSTURE["N-CRCR6-01"].disposition).toBe("RETAIN");
    expect(PHASE3_RESIDUAL_POSTURE["N-CRCR6-01"].productRemediation).toBe(false);

    const kickoffTest = readRepo(
      "tests/unit/cvr/phase-3-kickoff-gate.test.ts",
    );
    // Hard guard lives in the kickoff suite as a table/status-cell forbid.
    expect(kickoffTest).toContain("PHASE_3_AUTHORIZED");
    expect(kickoffTest).toMatch(/table\/status cell|table-cell|status cell/i);
    expect(kickoffTest).toContain(PHASE3_AUTHORIZED_FORBIDDEN);

    for (const rel of PHASE3_RESIDUAL_PACK_DOCUMENTS) {
      const body = readRepo(rel);
      const withoutProhibitions = body.replace(
        /\*{0,2}do(?:es)?\s+\*{0,2}not\*{0,2}\s+emit\s+`?PHASE_3_AUTHORIZED`?\*{0,2}\.?/gi,
        "",
      );
      expect(withoutProhibitions).not.toContain(PHASE3_AUTHORIZED_FORBIDDEN);
      expect(body).not.toMatch(
        /\|\s*\*{0,2}`?PHASE_3_AUTHORIZED`?\*{0,2}\s*\|/,
      );
    }
  });

  it("N-CRCR6-02: CVR-01 README Phase 2 header refresh remains accurate", () => {
    expect(PHASE3_RESIDUAL_POSTURE["N-CRCR6-02"].disposition).toBe("RETAIN");
    const readme = readRepo("docs/cvr-01/README.md");
    expect(readme).toContain("PHASE_2_TRUST_BOUNDARY_VERIFIED_WITH_LIMITATIONS");
    expect(readme).toContain("phase-3-kickoff");
    expect(readme).toContain("PHASE_3_KICKOFF_READINESS_COMPLETE");
    // Product authorization may later emit PHASE_3_AUTHORIZED in the Phase 3 status cell;
    // residual honesty only required the kickoff-era non-product accuracy.
    expect(readme).toMatch(/phase-3-kickoff|PHASE_3_AUTHORIZED/);
  });

  it("N-CRCR6-03: boundary proposal status co-stated with NOT_AUTHORIZED", () => {
    expect(PHASE3_RESIDUAL_POSTURE["N-CRCR6-03"].disposition).toBe(
      "RETAIN_WITH_CLARITY",
    );
    const proposal = readRepo(
      "docs/cvr-01/phase-3-kickoff/phase-3-boundary-proposal.md",
    );
    expect(proposal).toContain(PHASE3_BOUNDARY_PROPOSAL_STATUS);
    expect(proposal).toContain("NOT_AUTHORIZED");
    expect(proposal).toMatch(
      /proposal[- ]only|not\s+an?\s+authorization|≠\s*authorization|does\s+\*\*not\*\*\s+authorize/i,
    );
    expect(proposal).toMatch(
      /PHASE_3_BOUNDARY_PROPOSAL_READY_FOR_AUTHORIZATION[\s\S]{0,400}NOT_AUTHORIZED/,
    );
    expect(proposal).not.toMatch(
      /\|\s*\*{0,2}`?PHASE_3_AUTHORIZED`?\*{0,2}\s*\|/,
    );
  });

  it("N-CRCR6-04: no CI-green claim; local suites only language present", () => {
    expect(PHASE3_RESIDUAL_POSTURE["N-CRCR6-04"].disposition).toBe("RETAIN");
    const honesty = readRepo(
      "docs/cvr-01/phase-3-kickoff/residual-disposition-honesty.md",
    );
    expect(honesty).toContain("N-CRCR6-04");
    expect(honesty).toMatch(/local suites only|No CI-green claim|no CI runs/i);
    expect(honesty).toMatch(/not CI-green claimed from local suites/i);
    expect(PHASE3_RESIDUAL_NON_CLAIMS).toContain(
      "not_ci_green_claimed_from_local_suites",
    );
  });

  it("pack documents exist with honesty status and NOT APPROVED self-check", () => {
    for (const rel of PHASE3_RESIDUAL_PACK_DOCUMENTS) {
      expect(existsSync(path.join(REPO, rel)), rel).toBe(true);
    }
    const honesty = readRepo(
      "docs/cvr-01/phase-3-kickoff/residual-disposition-honesty.md",
    );
    expect(honesty).toContain(PHASE3_RESIDUAL_DISPOSITION_HONESTY_STATUS);
    expect(honesty).toContain(PHASE3_RESIDUAL_DISPOSITION_RETENTION_STATUS);
    for (const id of PHASE3_RESIDUAL_IDS) {
      expect(honesty).toContain(id);
    }
    expect(honesty).toContain("NOT APPROVED");
    expect(honesty).toContain("NOT_AUTHORIZED");
    expect(honesty).not.toMatch(/continuous ingestion is ready/i);

    const controls = readRepo(
      "docs/cvr-01/phase-3-kickoff/authorization-request.md",
    );
    // Residual honesty pack remains historical; APPROVED may be checked by a later product grant.
    expect(controls).toContain("NOT_AUTHORIZED");
    expect(typeof parsePhase3ApprovalCheckbox(controls).phase3Approved).toBe(
      "boolean",
    );
  });

  it("residual lock module stays free of ingest/BENCH coupling (product trees may exist later)", () => {
    // Residual honesty did not create product trees; a later authorized Phase 3 tip may.
    // Non-claim documents the avoidance; module must not import ingest/BENCH.
    // SoT after B65 leaf extract lives under capabilities/assurance; cvr/ is compat.
    const moduleSrc = readRepo(
      "capabilities/assurance/phase-3-residual-disposition.ts",
    );
    const compatSrc = readRepo("cvr/phase-3-residual-disposition.ts");
    expect(moduleSrc).not.toMatch(/research\/ingest|bench-auth|authorization-gate\.test/);
    expect(moduleSrc).toMatch(/phase-3-kickoff-gate/);
    expect(compatSrc).toMatch(/Compatibility re-export/);
    expect(existsSync(path.join(REPO, "cvr/phase-3-residual-disposition.ts"))).toBe(
      true,
    );
  });
});
