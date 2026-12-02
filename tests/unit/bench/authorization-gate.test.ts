/**
 * BENCH-03 / BENCH-04 authorization-gate lock (both tracks AUTHORIZED).
 */
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  BENCH_AUTH_ENFORCEMENT_ACTION,
  BENCH_AUTH_EVIDENCE_PATH,
  BENCH_AUTH_GATE_RESOLUTION_STATUS,
  BENCH_AUTH_HOLDOUT,
  BENCH_AUTH_NON_CLAIMS,
  BENCH_AUTH_PACK_DOCUMENTS,
  BENCH_AUTH_PRODUCT_BASELINE,
  BENCH_AUTH_SCIENTIFIC_STATUS,
  BENCH_AUTH_TRACK_STATE_AUTHORIZED,
  assertBenchAuthEvidenceConsistent,
  assertBenchExecutionTreesAbsent,
  benchAuthGateDigest,
  buildBenchAuthGateEvidence,
  parseBenchAuthApprovalCheckboxes,
} from "../../../bench/authorization-gate";

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");

function readRepo(rel: string): string {
  return readFileSync(path.join(REPO, rel), "utf8");
}

describe("BENCH-AUTH authorization-gate (A+B APPROVED)", () => {
  it("authorizes BENCH-03 and BENCH-04; holdout NOT_SEALED; no self-approve", () => {
    const evidence = buildBenchAuthGateEvidence();
    expect(evidence.gateResolutionStatus).toBe(
      BENCH_AUTH_GATE_RESOLUTION_STATUS,
    );
    expect(evidence.enforcementAction).toBe("STOP_UNAUTHORIZED_TRACKS_ONLY");
    expect(evidence.enforcementAction).toBe(BENCH_AUTH_ENFORCEMENT_ACTION);
    expect(evidence.tracks["BENCH-03"].state).toBe(
      BENCH_AUTH_TRACK_STATE_AUTHORIZED,
    );
    expect(evidence.tracks["BENCH-03"].implementationArtifactsCreated).toBe(
      true,
    );
    expect(evidence.tracks["BENCH-03"].executionTreeAbsent).toBe(false);
    expect(evidence.tracks["BENCH-03"].approvalEvidence).not.toBeNull();
    expect(evidence.tracks["BENCH-04"].state).toBe(
      BENCH_AUTH_TRACK_STATE_AUTHORIZED,
    );
    expect(evidence.tracks["BENCH-04"].approvalEvidence).not.toBeNull();
    expect(evidence.tracks["BENCH-04"].implementationArtifactsCreated).toBe(
      true,
    );
    expect(evidence.tracks["BENCH-04"].executionTreeAbsent).toBe(false);
    expect(evidence.productBaselinePreserved).toBe(BENCH_AUTH_PRODUCT_BASELINE);
    expect(evidence.scientificValidation).toBe(BENCH_AUTH_SCIENTIFIC_STATUS);
    expect(evidence.holdout).toBe(BENCH_AUTH_HOLDOUT);
    expect(evidence.nonClaims).toEqual([...BENCH_AUTH_NON_CLAIMS]);
    expect(evidence.nonClaims).toContain("not_self_approved");
    expect(evidence.nonClaims).toContain("not_bench_03_self_approved");
    expect(evidence.nonClaims).toContain("not_bench_04_self_approved");
    expect(evidence.nonClaims).toContain("not_holdout_sealed");
  });

  it("evidence JSON matches module exports and digest", () => {
    const onDisk = assertBenchAuthEvidenceConsistent(REPO);
    expect(onDisk.digest).toBe(benchAuthGateDigest());
    expect(onDisk.digest).toMatch(/^[a-f0-9]{64}$/);
    expect(onDisk.evidencePath).toBe(BENCH_AUTH_EVIDENCE_PATH);
  });

  it("pack documents exist and retain holdout NOT_SEALED language", () => {
    for (const rel of BENCH_AUTH_PACK_DOCUMENTS) {
      const full = path.join(REPO, rel);
      expect(existsSync(full), rel).toBe(true);
      const body = readRepo(rel);
      expect(body).toMatch(/NOT_SEALED|not.?sealed/i);
    }
    const resolution = readRepo("docs/bench-auth/gate-resolution.md");
    expect(resolution).toContain(BENCH_AUTH_GATE_RESOLUTION_STATUS);
  });

  it("keeps Request A and Request B APPROVED", () => {
    const controls = readRepo("docs/bench-auth/authorization-request.md");
    const parsed = parseBenchAuthApprovalCheckboxes(controls);
    expect(parsed.bench03Approved).toBe(true);
    expect(parsed.bench04Approved).toBe(true);
    expect(controls).toContain(BENCH_AUTH_GATE_RESOLUTION_STATUS);
  });

  it("requires both execution trees present", () => {
    assertBenchExecutionTreesAbsent(REPO);
    expect(existsSync(path.join(REPO, "docs/bench-03"))).toBe(true);
    expect(existsSync(path.join(REPO, "docs/bench-04"))).toBe(true);
  });

  it("pack-local gate status JSON agrees with dual authorization", () => {
    const raw = JSON.parse(
      readRepo("docs/bench-auth/authorization-gate-status.json"),
    ) as {
      gateResolutionStatus: string;
      enforcementAction: string;
      holdout: string;
      tracks: Record<
        string,
        { state: string; implementationArtifactsCreated: boolean }
      >;
    };
    expect(raw.gateResolutionStatus).toBe(BENCH_AUTH_GATE_RESOLUTION_STATUS);
    expect(raw.enforcementAction).toBe(BENCH_AUTH_ENFORCEMENT_ACTION);
    expect(raw.holdout).toBe(BENCH_AUTH_HOLDOUT);
    expect(raw.tracks["BENCH-03"].state).toBe("AUTHORIZED");
    expect(raw.tracks["BENCH-04"].state).toBe("AUTHORIZED");
    expect(raw.tracks["BENCH-03"].implementationArtifactsCreated).toBe(true);
    expect(raw.tracks["BENCH-04"].implementationArtifactsCreated).toBe(true);
  });

  it("preserves ASSURANCE-BOUNDARY non-certification language", () => {
    const boundary = readRepo("docs/evidence/external/ASSURANCE-BOUNDARY.md");
    expect(boundary).toMatch(/not third-party certification/i);
    expect(boundary.length).toBeGreaterThan(100);
  });

  it("forbids enterprise / sealed-holdout claims in gate pack", () => {
    for (const rel of BENCH_AUTH_PACK_DOCUMENTS) {
      const body = readRepo(rel);
      expect(body).not.toMatch(/\bis enterprise ready\b/i);
      expect(body).not.toMatch(/\bholdout is sealed\b/i);
    }
  });
});
