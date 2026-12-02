/**
 * BENCH Request A/B decision-pack honesty lock (live decision state).
 */
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  BENCH_03_AUTHORIZED_FORBIDDEN,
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
import {
  BENCH_AUTH_TRACK_STATE,
  BENCH_AUTH_TRACK_STATE_AUTHORIZED,
} from "../../../bench/authorization-gate";

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");

function readRepo(rel: string): string {
  return readFileSync(path.join(REPO, rel), "utf8");
}

describe("BENCH Request A/B decision-pack honesty", () => {
  it("keeps honesty complete with Request B approved / Request A awaiting", () => {
    const evidence = buildBenchRequestAbDecisionPackEvidence();
    expect(evidence.decisionPackStatus).toBe(
      "BENCH_REQUEST_AB_DECISION_PACK_HONESTY_COMPLETE",
    );
    expect(evidence.decisionPackStatus).toBe(
      BENCH_REQUEST_AB_DECISION_PACK_STATUS,
    );
    expect(evidence.decisionState).toBe(
      "REQUEST_B_APPROVED_REQUEST_A_AWAITING",
    );
    expect(evidence.decisionState).toBe(BENCH_REQUEST_AB_DECISION_STATE);
    expect(evidence.enforcementAction).toBe("STOP_UNAUTHORIZED_TRACKS_ONLY");
    expect(evidence.enforcementAction).toBe(
      BENCH_REQUEST_AB_ENFORCEMENT_ACTION,
    );
    expect(evidence.tracks["BENCH-03"].state).toBe(BENCH_AUTH_TRACK_STATE);
    expect(evidence.tracks["BENCH-04"].state).toBe(
      BENCH_AUTH_TRACK_STATE_AUTHORIZED,
    );
    expect(evidence.tracks["BENCH-03"].implementationArtifactsCreated).toBe(
      false,
    );
    expect(evidence.tracks["BENCH-04"].implementationArtifactsCreated).toBe(
      true,
    );
    expect(evidence.tracks["BENCH-03"].executionTreeAbsent).toBe(true);
    expect(evidence.tracks["BENCH-04"].executionTreeAbsent).toBe(false);
    expect(evidence.implementationArtifactsCreated).toBe(true);
    expect(evidence.executionTreesAbsent).toBe(false);
    expect(evidence.productBaselinePreserved).toBe(
      BENCH_REQUEST_AB_PRODUCT_BASELINE,
    );
    expect(evidence.nonClaims).toEqual([...BENCH_REQUEST_AB_NON_CLAIMS]);
    expect(evidence.nonClaims).toContain("not_self_approved");
    expect(evidence.nonClaims).toContain("not_request_a_approved");
    expect(evidence.nonClaims).toContain(
      "not_bench_03_implementation_authorized",
    );
  });

  it("evidence JSON matches module exports and digest", () => {
    const onDisk = assertBenchRequestAbEvidenceConsistent(REPO);
    expect(onDisk.digest).toBe(benchRequestAbDecisionPackDigest());
    expect(onDisk.digest).toMatch(/^[a-f0-9]{64}$/);
    expect(onDisk.evidencePath).toBe(BENCH_REQUEST_AB_EVIDENCE_PATH);
  });

  it("pack documents exist and still document NOT_AUTHORIZED for Request A", () => {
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
    expect(honesty).toContain(BENCH_REQUEST_AB_DECISION_STATE);
  });

  it("keeps Request A unchecked and Request B APPROVED", () => {
    const controls = readRepo("docs/bench-auth/authorization-request.md");
    const parsed = parseBenchRequestAbApprovalCheckboxes(controls);
    expect(parsed.bench03Approved).toBe(false);
    expect(parsed.bench04Approved).toBe(true);
    expect(controls).toContain(BENCH_REQUEST_AB_DECISION_PACK_STATUS);
  });

  it("enforces execution trees per live decision state", () => {
    assertBenchRequestAbExecutionTreesAbsent(REPO);
    expect(existsSync(path.join(REPO, "docs/bench-03"))).toBe(false);
    expect(existsSync(path.join(REPO, "docs/bench-04"))).toBe(true);
  });

  it("pack-local decision status JSON agrees with live state", () => {
    const raw = JSON.parse(
      readRepo("docs/bench-auth/decision-pack/authorization-gate-status.json"),
    ) as {
      decisionPackStatus: string;
      decisionState: string;
      enforcementAction: string;
      tracks: Record<string, { state: string }>;
    };
    expect(raw.decisionPackStatus).toBe(BENCH_REQUEST_AB_DECISION_PACK_STATUS);
    expect(raw.decisionState).toBe(BENCH_REQUEST_AB_DECISION_STATE);
    expect(raw.enforcementAction).toBe(BENCH_REQUEST_AB_ENFORCEMENT_ACTION);
    expect(raw.tracks["BENCH-03"].state).toBe(BENCH_AUTH_TRACK_STATE);
    expect(raw.tracks["BENCH-04"].state).toBe(BENCH_AUTH_TRACK_STATE_AUTHORIZED);
  });

  it("preserves ASSURANCE-BOUNDARY non-certification language", () => {
    const boundary = readRepo("docs/evidence/external/ASSURANCE-BOUNDARY.md");
    expect(boundary).toMatch(/not third-party certification/i);
  });

  it("forbids Phase 3 / BENCH-03 authorized / enterprise claims", () => {
    for (const rel of BENCH_REQUEST_AB_PACK_DOCUMENTS) {
      const body = readRepo(rel);
      expect(body).not.toContain("PHASE_3_AUTHORIZED");
      expect(body).not.toContain(BENCH_03_AUTHORIZED_FORBIDDEN);
      expect(body).not.toMatch(/\bis enterprise ready\b/i);
      expect(body).not.toMatch(/\bholdout is sealed\b/i);
    }
  });
});
