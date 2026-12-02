/**
 * BENCH Request A/B decision-pack honesty lock.
 */
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  BENCH_03_AUTHORIZED_FORBIDDEN,
  BENCH_04_AUTHORIZED_FORBIDDEN,
  BENCH_REQUEST_AB_DECISION_PACK_STATUS,
  BENCH_REQUEST_AB_DECISION_STATE,
  BENCH_REQUEST_AB_ENFORCEMENT_ACTION,
  BENCH_REQUEST_AB_EVIDENCE_PATH,
  BENCH_REQUEST_AB_NON_CLAIMS,
  BENCH_REQUEST_AB_PACK_DOCUMENTS,
  BENCH_REQUEST_AB_PRODUCT_BASELINE,
  BENCH_REQUEST_AB_TRACK_STATE,
  BENCH_REQUEST_AB_TRACKS,
  assertBenchRequestAbEvidenceConsistent,
  assertBenchRequestAbExecutionTreesAbsent,
  benchRequestAbDecisionPackDigest,
  buildBenchRequestAbDecisionPackEvidence,
  parseBenchRequestAbApprovalCheckboxes,
} from "../../../bench/request-ab-decision-pack";

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");

function readRepo(rel: string): string {
  return readFileSync(path.join(REPO, rel), "utf8");
}

describe("BENCH Request A/B decision-pack honesty", () => {
  it("keeps both tracks NOT_AUTHORIZED, awaiting human decision, STOP", () => {
    const evidence = buildBenchRequestAbDecisionPackEvidence();
    expect(evidence.decisionPackStatus).toBe(
      "BENCH_REQUEST_AB_DECISION_PACK_HONESTY_COMPLETE",
    );
    expect(evidence.decisionPackStatus).toBe(
      BENCH_REQUEST_AB_DECISION_PACK_STATUS,
    );
    expect(evidence.decisionState).toBe("AWAITING_HUMAN_REQUEST_AB_DECISION");
    expect(evidence.decisionState).toBe(BENCH_REQUEST_AB_DECISION_STATE);
    expect(evidence.enforcementAction).toBe("STOP_NO_IMPLEMENTATION");
    expect(evidence.enforcementAction).toBe(
      BENCH_REQUEST_AB_ENFORCEMENT_ACTION,
    );
    for (const track of BENCH_REQUEST_AB_TRACKS) {
      expect(evidence.tracks[track].state).toBe("NOT_AUTHORIZED");
      expect(evidence.tracks[track].state).toBe(BENCH_REQUEST_AB_TRACK_STATE);
      expect(evidence.tracks[track].decisionState).toBe(
        BENCH_REQUEST_AB_DECISION_STATE,
      );
      expect(evidence.tracks[track].approvalEvidence).toBeNull();
      expect(evidence.tracks[track].implementationArtifactsCreated).toBe(false);
      expect(evidence.tracks[track].executionTreeAbsent).toBe(true);
    }
    expect(evidence.approvalEvidence).toBeNull();
    expect(evidence.implementationArtifactsCreated).toBe(false);
    expect(evidence.executionTreesAbsent).toBe(true);
    expect(evidence.productBaselinePreserved).toBe(
      BENCH_REQUEST_AB_PRODUCT_BASELINE,
    );
    expect(evidence.nonClaims).toEqual([...BENCH_REQUEST_AB_NON_CLAIMS]);
    expect(evidence.nonClaims).toContain("not_self_approved");
    expect(evidence.nonClaims).toContain("not_request_a_approved");
    expect(evidence.nonClaims).toContain("not_request_b_approved");
    expect(evidence.nonClaims).toContain(
      "not_bench_03_implementation_authorized",
    );
    expect(evidence.nonClaims).toContain(
      "not_bench_04_implementation_authorized",
    );
  });

  it("evidence JSON matches module exports and digest", () => {
    const onDisk = assertBenchRequestAbEvidenceConsistent(REPO);
    expect(onDisk.digest).toBe(benchRequestAbDecisionPackDigest());
    expect(onDisk.digest).toMatch(/^[a-f0-9]{64}$/);
    expect(onDisk.evidencePath).toBe(BENCH_REQUEST_AB_EVIDENCE_PATH);
  });

  it("pack documents exist and carry honesty + NOT_AUTHORIZED", () => {
    for (const rel of BENCH_REQUEST_AB_PACK_DOCUMENTS) {
      const full = path.join(REPO, rel);
      expect(existsSync(full), rel).toBe(true);
      const body = readRepo(rel);
      expect(body).toContain("NOT_AUTHORIZED");
    }
    const honesty = readRepo(
      "docs/bench-auth/decision-pack/decision-pack-honesty.md",
    );
    expect(honesty).toContain(BENCH_REQUEST_AB_DECISION_PACK_STATUS);
    expect(honesty).toContain("NOT APPROVED");
    expect(honesty).toMatch(/does \*\*not\*\* check \*\*APPROVED\*\*/i);
    expect(honesty).toContain(BENCH_REQUEST_AB_DECISION_STATE);
  });

  it("keeps Request A/B APPROVED checkboxes unchecked", () => {
    const controls = readRepo("docs/bench-auth/authorization-request.md");
    const parsed = parseBenchRequestAbApprovalCheckboxes(controls);
    expect(parsed.bench03Approved).toBe(false);
    expect(parsed.bench04Approved).toBe(false);
    expect(controls).toContain(BENCH_REQUEST_AB_DECISION_PACK_STATUS);
    expect(controls).toMatch(
      /Effect on Request A \/ Request B[\s\S]*None[\s\S]*decision-pack/i,
    );
  });

  it("forbids BENCH-03 / BENCH-04 execution trees while NOT_AUTHORIZED", () => {
    assertBenchRequestAbExecutionTreesAbsent(REPO);
    expect(existsSync(path.join(REPO, "docs/bench-03"))).toBe(false);
    expect(existsSync(path.join(REPO, "docs/bench-04"))).toBe(false);
  });

  it("pack-local gate status JSON agrees with NOT_AUTHORIZED + STOP", () => {
    const raw = JSON.parse(
      readRepo("docs/bench-auth/decision-pack/authorization-gate-status.json"),
    ) as {
      decisionPackStatus: string;
      decisionState: string;
      enforcementAction: string;
      tracks: Record<
        string,
        {
          state: string;
          decisionState: string;
          implementationArtifactsCreated: boolean;
        }
      >;
    };
    expect(raw.decisionPackStatus).toBe(BENCH_REQUEST_AB_DECISION_PACK_STATUS);
    expect(raw.decisionState).toBe(BENCH_REQUEST_AB_DECISION_STATE);
    expect(raw.enforcementAction).toBe(BENCH_REQUEST_AB_ENFORCEMENT_ACTION);
    expect(raw.tracks["BENCH-03"].state).toBe(BENCH_REQUEST_AB_TRACK_STATE);
    expect(raw.tracks["BENCH-04"].state).toBe(BENCH_REQUEST_AB_TRACK_STATE);
    expect(raw.tracks["BENCH-03"].decisionState).toBe(
      BENCH_REQUEST_AB_DECISION_STATE,
    );
    expect(raw.tracks["BENCH-04"].decisionState).toBe(
      BENCH_REQUEST_AB_DECISION_STATE,
    );
    expect(raw.tracks["BENCH-03"].implementationArtifactsCreated).toBe(false);
    expect(raw.tracks["BENCH-04"].implementationArtifactsCreated).toBe(false);
  });

  it("preserves ASSURANCE-BOUNDARY non-certification language", () => {
    const boundary = readRepo("docs/evidence/external/ASSURANCE-BOUNDARY.md");
    expect(boundary).toMatch(/not third-party certification/i);
    expect(boundary.length).toBeGreaterThan(100);
  });

  it("forbids positive BENCH_03/04_AUTHORIZED and enterprise/sealed claims", () => {
    for (const rel of BENCH_REQUEST_AB_PACK_DOCUMENTS) {
      const body = readRepo(rel);
      const withoutProhibitions = body
        .replace(
          /\*{0,2}do(?:es)?\s+\*{0,2}not\*{0,2}\s+emit\s+`?BENCH_03_AUTHORIZED`?\*{0,2}\.?/gi,
          "",
        )
        .replace(
          /\*{0,2}do(?:es)?\s+\*{0,2}not\*{0,2}\s+emit\s+`?BENCH_04_AUTHORIZED`?\*{0,2}\.?/gi,
          "",
        );
      expect(withoutProhibitions).not.toContain(BENCH_03_AUTHORIZED_FORBIDDEN);
      expect(withoutProhibitions).not.toContain(BENCH_04_AUTHORIZED_FORBIDDEN);
      expect(body).not.toMatch(
        /\|\s*\*{0,2}`?BENCH_03_AUTHORIZED`?\*{0,2}\s*\|/,
      );
      expect(body).not.toMatch(
        /\|\s*\*{0,2}`?BENCH_04_AUTHORIZED`?\*{0,2}\s*\|/,
      );
      expect(body).not.toContain("PHASE_3_AUTHORIZED");
      expect(body).not.toMatch(/\bis enterprise ready\b/i);
      expect(body).not.toMatch(/\bholdout is sealed\b/i);
    }
  });

  it("readiness matrix keeps awaiting human decision and trees forbidden", () => {
    const matrix = readRepo(
      "docs/bench-auth/decision-pack/decision-readiness-matrix.md",
    );
    expect(matrix).toContain(BENCH_REQUEST_AB_DECISION_PACK_STATUS);
    expect(matrix).toContain(BENCH_REQUEST_AB_DECISION_STATE);
    expect(matrix).toContain("NOT_AUTHORIZED");
    expect(matrix).toMatch(/May `docs\/bench-03\/` or `docs\/bench-04\/`[\s\S]*\*\*No\*\*/);
    expect(matrix).toMatch(/Do not check APPROVED/i);
  });
});
