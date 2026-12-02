/**
 * BENCH Request A/B decision-pack lock (both APPROVED).
 */
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  BENCH_03_AUTHORIZED_TOKEN,
  BENCH_04_AUTHORIZED_TOKEN,
  BENCH_REQUEST_AB_DECISION_PACK_STATUS,
  BENCH_REQUEST_AB_DECISION_STATE,
  BENCH_REQUEST_AB_ENFORCEMENT_ACTION,
  BENCH_REQUEST_AB_EVIDENCE_PATH,
  BENCH_REQUEST_AB_NON_CLAIMS,
  BENCH_REQUEST_AB_PACK_DOCUMENTS,
  BENCH_REQUEST_AB_PRODUCT_BASELINE,
  assertBenchRequestAbEvidenceConsistent,
  assertBenchRequestAbExecutionTreesAbsent,
  benchRequestAbDecisionPackDigest,
  buildBenchRequestAbDecisionPackEvidence,
  parseBenchRequestAbApprovalCheckboxes,
} from "../../../bench/request-ab-decision-pack";
import { BENCH_AUTH_TRACK_STATE_AUTHORIZED } from "../../../bench/authorization-gate";

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");

function readRepo(rel: string): string {
  return readFileSync(path.join(REPO, rel), "utf8");
}

describe("BENCH Request A/B decision-pack (A+B APPROVED)", () => {
  it("records Request A and Request B APPROVED with STOP_UNAUTHORIZED_TRACKS_ONLY", () => {
    const evidence = buildBenchRequestAbDecisionPackEvidence();
    expect(evidence.decisionPackStatus).toBe(
      BENCH_REQUEST_AB_DECISION_PACK_STATUS,
    );
    expect(evidence.decisionState).toBe("REQUEST_A_AND_B_APPROVED");
    expect(evidence.decisionState).toBe(BENCH_REQUEST_AB_DECISION_STATE);
    expect(evidence.enforcementAction).toBe("STOP_UNAUTHORIZED_TRACKS_ONLY");
    expect(evidence.enforcementAction).toBe(
      BENCH_REQUEST_AB_ENFORCEMENT_ACTION,
    );
    expect(evidence.tracks["BENCH-03"].state).toBe(
      BENCH_AUTH_TRACK_STATE_AUTHORIZED,
    );
    expect(evidence.tracks["BENCH-04"].state).toBe(
      BENCH_AUTH_TRACK_STATE_AUTHORIZED,
    );
    expect(evidence.tracks["BENCH-03"].implementationArtifactsCreated).toBe(
      true,
    );
    expect(evidence.tracks["BENCH-04"].implementationArtifactsCreated).toBe(
      true,
    );
    expect(evidence.tracks["BENCH-03"].executionTreeAbsent).toBe(false);
    expect(evidence.tracks["BENCH-04"].executionTreeAbsent).toBe(false);
    expect(evidence.implementationArtifactsCreated).toBe(true);
    expect(evidence.executionTreesAbsent).toBe(false);
    expect(evidence.bench03AuthorizedToken).toBe(BENCH_03_AUTHORIZED_TOKEN);
    expect(evidence.bench04AuthorizedToken).toBe(BENCH_04_AUTHORIZED_TOKEN);
    expect(evidence.productBaselinePreserved).toBe(
      BENCH_REQUEST_AB_PRODUCT_BASELINE,
    );
    expect(evidence.nonClaims).toEqual([...BENCH_REQUEST_AB_NON_CLAIMS]);
    expect(evidence.nonClaims).toContain("not_self_approved");
    expect(evidence.nonClaims).toContain("not_bench_03_self_approved");
    expect(evidence.nonClaims).toContain("not_bench_04_self_approved");
    expect(evidence.nonClaims).toContain("not_holdout_sealed");
  });

  it("evidence JSON matches module exports and digest", () => {
    const onDisk = assertBenchRequestAbEvidenceConsistent(REPO);
    expect(onDisk.digest).toBe(benchRequestAbDecisionPackDigest());
    expect(onDisk.digest).toMatch(/^[a-f0-9]{64}$/);
    expect(onDisk.evidencePath).toBe(BENCH_REQUEST_AB_EVIDENCE_PATH);
  });

  it("pack documents exist and retain holdout / NOT APPROVED self-check language", () => {
    for (const rel of BENCH_REQUEST_AB_PACK_DOCUMENTS) {
      const full = path.join(REPO, rel);
      expect(existsSync(full), rel).toBe(true);
      const body = readRepo(rel);
      expect(body).toMatch(/NOT_SEALED|not.?sealed|NOT APPROVED/i);
    }
    const honesty = readRepo(
      "docs/bench-auth/decision-pack/decision-pack-honesty.md",
    );
    expect(honesty).toContain(BENCH_REQUEST_AB_DECISION_PACK_STATUS);
    expect(honesty).toContain(BENCH_REQUEST_AB_DECISION_STATE);
    expect(honesty).toContain("NOT APPROVED");
  });

  it("keeps Request A and Request B APPROVED", () => {
    const controls = readRepo("docs/bench-auth/authorization-request.md");
    const parsed = parseBenchRequestAbApprovalCheckboxes(controls);
    expect(parsed.bench03Approved).toBe(true);
    expect(parsed.bench04Approved).toBe(true);
    expect(controls).toContain(BENCH_REQUEST_AB_DECISION_PACK_STATUS);
  });

  it("requires both execution trees present", () => {
    assertBenchRequestAbExecutionTreesAbsent(REPO);
    expect(existsSync(path.join(REPO, "docs/bench-03"))).toBe(true);
    expect(existsSync(path.join(REPO, "docs/bench-04"))).toBe(true);
  });

  it("pack-local decision status JSON agrees with dual APPROVED state", () => {
    const raw = JSON.parse(
      readRepo("docs/bench-auth/decision-pack/authorization-gate-status.json"),
    ) as {
      decisionPackStatus: string;
      decisionState: string;
      enforcementAction: string;
      holdout: string;
      tracks: Record<string, { state: string; decisionState?: string }>;
    };
    expect(raw.decisionPackStatus).toBe(BENCH_REQUEST_AB_DECISION_PACK_STATUS);
    expect(raw.decisionState).toBe(BENCH_REQUEST_AB_DECISION_STATE);
    expect(raw.enforcementAction).toBe(BENCH_REQUEST_AB_ENFORCEMENT_ACTION);
    expect(raw.holdout).toBe("NOT_SEALED");
    expect(raw.tracks["BENCH-03"].state).toBe("AUTHORIZED");
    expect(raw.tracks["BENCH-04"].state).toBe("AUTHORIZED");
  });

  it("preserves ASSURANCE-BOUNDARY non-certification language", () => {
    const boundary = readRepo("docs/evidence/external/ASSURANCE-BOUNDARY.md");
    expect(boundary).toMatch(/not third-party certification/i);
  });

  it("forbids enterprise / sealed-holdout claims", () => {
    for (const rel of BENCH_REQUEST_AB_PACK_DOCUMENTS) {
      const body = readRepo(rel);
      expect(body).not.toMatch(/\bis enterprise ready\b/i);
      expect(body).not.toMatch(/\bholdout is sealed\b/i);
    }
  });

  it("readiness matrix reflects both requests approved and no self-approval", () => {
    const matrix = readRepo(
      "docs/bench-auth/decision-pack/decision-readiness-matrix.md",
    );
    expect(matrix).toContain(BENCH_REQUEST_AB_DECISION_PACK_STATUS);
    expect(matrix).toContain(BENCH_REQUEST_AB_DECISION_STATE);
    expect(matrix).toContain("AUTHORIZED");
    expect(matrix).toMatch(/Are BENCH-03 results self-approved\?[\s\S]*\*\*No\*\*/);
    expect(matrix).toMatch(/Are BENCH-04 results self-approved\?[\s\S]*\*\*No\*\*/);
  });
});
