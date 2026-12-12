/**
 * BENCH-04 CBOM interoperability workloads lock.
 */
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  BENCH_03_AUTHORIZED_FORBIDDEN,
  BENCH_04_EVIDENCE_PATH,
  BENCH_04_EXECUTION_TREE,
  BENCH_04_NON_CLAIMS,
  BENCH_04_PACK_DOCUMENTS,
  BENCH_04_TRACK_STATE,
  BENCH_04_WORKLOAD_STATUS,
  PHASE_3_AUTHORIZED_FORBIDDEN,
  assertBench04Authorization,
  assertBench04EvidenceConsistent,
  bench04WorkloadDigest,
  buildBench04WorkloadEvidence,
  loadFixtureManifest,
  runBench04Workloads,
} from "../../../bench/bench-04-workloads";
import { parseBenchAuthApprovalCheckboxes } from "../../../bench/authorization-gate";

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");

function readRepo(rel: string): string {
  return readFileSync(path.join(REPO, rel), "utf8");
}

describe("BENCH-04 CBOM interoperability workloads", () => {
  it("records Request B APPROVED (Request A may also be APPROVED)", () => {
    const controls = readRepo("docs/bench-auth/authorization-request.md");
    const parsed = parseBenchAuthApprovalCheckboxes(controls);
    expect(parsed.bench04Approved).toBe(true);
    expect(parsed.bench03Approved).toBe(true);
    assertBench04Authorization(REPO);
  });

  it("keeps execution tree present (BENCH-03 may coexist)", () => {
    expect(existsSync(path.join(REPO, BENCH_04_EXECUTION_TREE))).toBe(true);
    expect(existsSync(path.join(REPO, "docs/bench-03"))).toBe(true);
  });

  it("fixture manifest hashes match on-disk bytes", () => {
    const fixtures = loadFixtureManifest(REPO);
    expect(fixtures.length).toBeGreaterThanOrEqual(6);
    for (const f of fixtures) {
      const buf = readFileSync(path.join(REPO, f.path));
      expect(createHash("sha256").update(buf).digest("hex")).toBe(f.sha256);
    }
  });

  it("workloads match expected accept/reject posture with semantic score", () => {
    const { results, metrics } = runBench04Workloads(REPO);
    expect(results.length).toBe(metrics.fixturesAttempted);
    expect(metrics.schemaConformanceRate).toBe(1);
    expect(metrics.importExportSuccessRate).toBe(1);
    expect(metrics.meanSemanticPreservationScore).toBe(1);
    expect(metrics.independentToolingCompatibility).toBe("NE");
    expect(metrics.determinismPassRate).toBe(1);
    const accept17 = results.find((r) => r.fixtureId === "synthetic-1.7-valid");
    expect(accept17?.structuralValidationOk).toBe(true);
    const reject18 = results.find((r) => r.fixtureId === "synthetic-1.8-reject");
    expect(reject18?.structuralValidationOk).toBe(false);
    expect(reject18?.errorTaxonomy).toContain("unsupported-spec-version");
  });

  it("evidence JSON matches module exports and digest", () => {
    const onDisk = assertBench04EvidenceConsistent(REPO);
    expect(onDisk.workloadStatus).toBe(BENCH_04_WORKLOAD_STATUS);
    expect(onDisk.trackState).toBe(BENCH_04_TRACK_STATE);
    expect(onDisk.productCodeModified).toBe(false);
    expect(onDisk.distinctFromAdv008SchemaCi).toBe(true);
    expect(onDisk.digest).toBe(
      bench04WorkloadDigest(buildBench04WorkloadEvidence(onDisk.metrics)),
    );
    expect(onDisk.evidencePath).toBe(BENCH_04_EVIDENCE_PATH);
    expect(onDisk.nonClaims).toEqual([...BENCH_04_NON_CLAIMS]);
    expect(onDisk.nonClaims).toContain("not_self_approved");
    expect(onDisk.nonClaims).toContain("not_adv_008_schema_ci_substitute");
  });

  it("pack documents exist and forbid Phase 3 / BENCH-03 / self-approve inflation", () => {
    for (const rel of BENCH_04_PACK_DOCUMENTS) {
      expect(existsSync(path.join(REPO, rel)), rel).toBe(true);
    }
    const summary = readRepo("docs/bench-04/executive-summary.md");
    expect(summary).toContain("NOT APPROVED");
    expect(summary).toMatch(/Distinct from ADV-DISC-008/i);
    expect(summary).toMatch(/accept 1\.7/i);
    expect(summary).toMatch(/reject 1\.8/i);
    expect(summary).not.toMatch(/reject 1\.7/i);
    expect(summary).not.toContain(PHASE_3_AUTHORIZED_FORBIDDEN);
    expect(summary).not.toContain(BENCH_03_AUTHORIZED_FORBIDDEN);
    expect(summary).not.toMatch(/\bis enterprise ready\b/i);
    const failure = readRepo("docs/bench-04/failure-analysis.md");
    expect(failure).toContain("synthetic-1.8-reject");
    expect(failure).not.toContain("synthetic-1.7-reject");
  });

  it("preserves ASSURANCE-BOUNDARY non-certification language", () => {
    const boundary = readRepo("docs/evidence/external/ASSURANCE-BOUNDARY.md");
    expect(boundary).toMatch(/not third-party certification/i);
  });
});
